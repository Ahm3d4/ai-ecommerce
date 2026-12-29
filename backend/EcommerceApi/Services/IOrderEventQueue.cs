namespace EcommerceApi.Services;

public sealed record OrderPlacedEvent(
    int OrderId,
    int UserId,
    decimal TotalAmount,
    decimal RemainingBalance,
    IReadOnlyList<int> PurchasedProductIds,
    DateTime EnqueuedAtUtc
);

public interface IOrderEventQueue
{
    ValueTask EnqueueAsync(OrderPlacedEvent orderEvent, CancellationToken cancellationToken = default);
    ValueTask<OrderPlacedEvent> DequeueAsync(CancellationToken cancellationToken);
}
