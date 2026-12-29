using System.Threading.Channels;

namespace EcommerceApi.Services;

public sealed class OrderEventQueue : IOrderEventQueue
{
    private readonly Channel<OrderPlacedEvent> _channel;

    public OrderEventQueue(int capacity = 1000)
    {
        var options = new BoundedChannelOptions(capacity)
        {
            FullMode = BoundedChannelFullMode.Wait,
            SingleReader = true,
            SingleWriter = false
        };
        _channel = Channel.CreateBounded<OrderPlacedEvent>(options);
    }

    public ValueTask EnqueueAsync(OrderPlacedEvent orderEvent, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(orderEvent);
        return _channel.Writer.WriteAsync(orderEvent, cancellationToken);
    }

    public ValueTask<OrderPlacedEvent> DequeueAsync(CancellationToken cancellationToken)
    {
        return _channel.Reader.ReadAsync(cancellationToken);
    }
}
