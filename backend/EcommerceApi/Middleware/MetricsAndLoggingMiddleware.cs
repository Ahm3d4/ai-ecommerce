using System.Diagnostics;
using System.Text;

namespace EcommerceApi.Middleware;

public sealed class MetricsAndLoggingMiddleware
{
    private static long _totalRequests;
    private static long _totalErrors;
    private static long _inFlightRequests;
    private static long _totalDurationMs;

    private readonly RequestDelegate _next;
    private readonly ILogger<MetricsAndLoggingMiddleware> _logger;

    public MetricsAndLoggingMiddleware(
        RequestDelegate next,
        ILogger<MetricsAndLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault()
                            ?? Guid.NewGuid().ToString("N");
        context.Response.Headers["X-Correlation-ID"] = correlationId;

        Interlocked.Increment(ref _totalRequests);
        Interlocked.Increment(ref _inFlightRequests);
        var sw = Stopwatch.StartNew();

        try
        {
            await _next(context);
            sw.Stop();

            if (context.Response.StatusCode >= 400)
            {
                Interlocked.Increment(ref _totalErrors);
            }
        }
        catch
        {
            sw.Stop();
            Interlocked.Increment(ref _totalErrors);
            throw;
        }
        finally
        {
            Interlocked.Decrement(ref _inFlightRequests);
            Interlocked.Add(ref _totalDurationMs, sw.ElapsedMilliseconds);

            _logger.LogInformation(
                "HTTP {Method} {Path} responded {StatusCode} in {ElapsedMs}ms [CorrelationId={CorrelationId}]",
                context.Request.Method,
                context.Request.Path,
                context.Response.StatusCode,
                sw.ElapsedMilliseconds,
                correlationId);
        }
    }

    public static string GetPrometheusMetrics()
    {
        var sb = new StringBuilder();
        var totalReq = Interlocked.Read(ref _totalRequests);
        var totalErr = Interlocked.Read(ref _totalErrors);
        var inFlight = Interlocked.Read(ref _inFlightRequests);
        var totalMs = Interlocked.Read(ref _totalDurationMs);
        var workingSet = Environment.WorkingSet;

        sb.AppendLine("# HELP ecommerce_http_requests_total Total number of HTTP requests received.");
        sb.AppendLine("# TYPE ecommerce_http_requests_total counter");
        sb.AppendLine($"ecommerce_http_requests_total {totalReq}");

        sb.AppendLine("# HELP ecommerce_http_errors_total Total number of HTTP 4xx/5xx error responses.");
        sb.AppendLine("# TYPE ecommerce_http_errors_total counter");
        sb.AppendLine($"ecommerce_http_errors_total {totalErr}");

        sb.AppendLine("# HELP ecommerce_http_requests_in_flight Current number of active in-flight HTTP requests.");
        sb.AppendLine("# TYPE ecommerce_http_requests_in_flight gauge");
        sb.AppendLine($"ecommerce_http_requests_in_flight {inFlight}");

        sb.AppendLine("# HELP ecommerce_http_request_duration_ms_sum Cumulative HTTP request duration in milliseconds.");
        sb.AppendLine("# TYPE ecommerce_http_request_duration_ms_sum counter");
        sb.AppendLine($"ecommerce_http_request_duration_ms_sum {totalMs}");

        sb.AppendLine("# HELP process_working_set_bytes Process working set memory in bytes.");
        sb.AppendLine("# TYPE process_working_set_bytes gauge");
        sb.AppendLine($"process_working_set_bytes {workingSet}");

        return sb.ToString();
    }
}
