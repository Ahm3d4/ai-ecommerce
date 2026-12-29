using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EcommerceApi.Migrations
{
    public partial class ReplaceCatalogWithDevicesAndComponents : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM ProductReviews;
                DELETE FROM OrderItems;
                DELETE FROM Products;

                INSERT INTO Products
                    (Id, Category, Subcategory, CreatedAt, Description, ImageUrl, Name, Price, StockQuantity)
                VALUES
                    (1, 'Devices', 'Laptops', '2026-10-09 09:55:00', '13-inch laptop with an M4 chip, Liquid Retina display, and all-day battery life.', 'https://images.unsplash.com/photo-1517336714739-489689fd1ca8', 'Apple MacBook Air 13-inch M4', 999.00, 18),
                    (2, 'Devices', 'Gaming Desktops', '2026-10-09 09:55:01', 'High-performance gaming desktop with an AMD Ryzen 7 processor, GeForce RTX graphics, and 32GB of memory.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c', 'HP OMEN 35L Gaming Desktop', 1799.99, 8),
                    (3, 'Devices', 'Consoles', '2026-10-09 09:55:02', 'Slim current-generation console with 4K gaming, fast loading, and a wireless DualSense controller.', 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db', 'PlayStation 5 Slim Console', 499.99, 14),
                    (4, 'Peripherals', 'Mice', '2026-10-09 09:55:03', 'Wireless productivity mouse with MagSpeed scrolling, quiet clicks, and multi-device Bluetooth support.', 'https://images.unsplash.com/photo-1527814050087-3793815479db', 'Logitech MX Master 3S', 99.99, 30),
                    (5, 'Peripherals', 'Keyboards', '2026-10-09 09:55:04', 'Wireless mechanical keyboard with a programmable layout, hot-swappable switches, and a durable aluminum body.', 'https://images.unsplash.com/photo-1595225476474-87563907a212', 'Keychron Q1 Max Mechanical Keyboard', 199.00, 22),
                    (6, 'Peripherals', 'Mouse Pads', '2026-10-09 09:55:05', 'Large cloth gaming surface with a smooth tracking texture, stitched edges, and a non-slip rubber base.', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7', 'Logitech G640 Gaming Mouse Pad', 39.99, 40),
                    (7, 'Peripherals', 'Controllers', '2026-10-09 09:55:06', 'Wireless controller with textured grips, remappable buttons, and support for Xbox consoles and Windows.', 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08', 'Xbox Wireless Controller', 59.99, 26),
                    (8, 'PC Components', 'GPUs', '2026-10-09 09:55:07', 'Blackwell graphics card with DLSS 4, ray tracing, and 12GB of GDDR7 memory for high-resolution gaming.', 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 'NVIDIA GeForce RTX 5070', 549.99, 11),
                    (9, 'PC Components', 'CPUs', '2026-10-09 09:55:08', '16-core desktop processor designed for demanding gaming, streaming, and content creation workloads.', 'https://images.unsplash.com/photo-1555617981-dac3880eac6e', 'AMD Ryzen 9 9950X', 599.99, 13),
                    (10, 'PC Components', 'Motherboards', '2026-10-09 09:55:09', 'AM5 ATX motherboard with PCIe 5.0, DDR5 support, Wi-Fi 7, and high-speed networking.', 'https://images.unsplash.com/photo-1518770660439-4636190af475', 'ASUS ROG Strix X870E-E Gaming WiFi', 499.99, 9),
                    (11, 'PC Components', 'Storage', '2026-10-09 09:55:10', '2TB PCIe 4.0 NVMe SSD with high sequential read speeds for operating systems and game libraries.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b', 'Samsung 990 Pro 2TB NVMe SSD', 169.99, 31),
                    (12, 'PC Components', 'RAM', '2026-10-09 09:55:11', '32GB DDR5 memory kit tuned for modern gaming desktops and content-creation workstations.', 'https://images.unsplash.com/photo-1562976540-1502c2145186', 'Corsair Vengeance DDR5 32GB', 109.99, 27),
                    (13, 'PC Components', 'Power Supplies', '2026-10-09 09:55:12', 'Fully modular 850W ATX 3.1 power supply with 80 PLUS Gold efficiency and native PCIe 5.1 support.', 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad', 'Corsair RM850e Power Supply', 119.99, 16),
                    (14, 'Accessories', 'Cables', '2026-10-09 09:55:13', 'Durable 100W USB-C cable for fast charging, high-speed data transfer, and laptop connectivity.', 'https://images.unsplash.com/photo-1587033411391-5d9e51cce126', 'Anker 333 USB-C Cable', 19.99, 75),
                    (15, 'Accessories', 'Gaming Tables', '2026-10-09 09:55:14', 'Electric sit-stand gaming desk with programmable height presets, a sturdy frame, and integrated cable management.', 'https://images.unsplash.com/photo-1593640495253-23196b27a87f', 'Secretlab MAGNUS Pro', 799.00, 7),
                    (16, 'Accessories', 'Lights', '2026-10-09 09:55:15', 'Color-capable smart light bar that mounts behind a monitor and syncs ambient lighting with on-screen content.', 'https://images.unsplash.com/photo-1558008258-3256797b43f3', 'Philips Hue Play Light Bar', 129.99, 20),
                    (17, 'Accessories', 'Fans', '2026-10-09 09:55:16', 'Quiet 120mm premium PC case fan with strong static pressure and a long-life fluid dynamic bearing.', 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 'Noctua NF-A12x25 PWM Fan', 34.90, 36);
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM ProductReviews; DELETE FROM OrderItems; DELETE FROM Products;");
        }
    }
}
