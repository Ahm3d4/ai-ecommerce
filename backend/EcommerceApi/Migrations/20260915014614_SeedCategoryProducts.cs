using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EcommerceApi.Migrations
{
    /// <inheritdoc />
    public partial class SeedCategoryProducts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT IGNORE INTO Products (Id, Category, Subcategory, CreatedAt, Description, ImageUrl, Name, Price, StockQuantity)
                VALUES
                (11, 'Peripherals', 'Mice', '2026-09-15 01:00:00', 'Lightweight wireless mouse with a precision sensor and programmable buttons.', 'https://images.unsplash.com/photo-1527814050087-3793815479db', 'Precision Wireless Mouse', 69.00, 44),
                    (12, 'Gaming', 'Gaming Chairs', '2026-09-15 01:00:01', 'Ergonomic gaming chair with adjustable lumbar support and breathable mesh.', 'https://images.unsplash.com/photo-1598550476439-6847785fceb6', 'Ergonomic Gaming Chair', 279.00, 16),
                    (13, 'Audio', 'Microphones', '2026-09-15 01:00:02', 'USB condenser microphone with a shock mount for clear voice recording.', 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc', 'USB Studio Microphone', 129.00, 24),
                    (14, 'Accessories', 'Cables', '2026-09-15 01:00:03', 'Braided USB-C cable supporting fast charging and high-speed data transfer.', 'https://images.unsplash.com/photo-1587033411391-5d9e51cce126', 'Braided USB-C Cable', 24.00, 90),
                    (15, 'Workspace', 'Office Chairs', '2026-09-15 01:00:04', 'Adjustable office chair with breathable support and smooth rolling casters.', 'https://images.unsplash.com/photo-1505843490701-5be5d4b8f6b7', 'Task Office Chair', 219.00, 21),
                    (16, 'Components', 'Graphics Cards', '2026-09-15 01:00:05', 'High-performance graphics card designed for demanding creative and gaming workloads.', 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 'Performance Graphics Card', 699.00, 9),
                    (17, 'Networking', 'Routers', '2026-09-15 01:00:06', 'Wi-Fi 6 router with fast dual-band coverage for connected workspaces.', 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2', 'Wi-Fi 6 Router', 159.00, 18),
                    (18, 'Power', 'Power Supplies', '2026-09-15 01:00:07', 'Quiet modular power supply with efficient output for modern desktop systems.', 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad', 'Modular Power Supply', 139.00, 14),
                    (19, 'Peripherals', 'Webcams', '2026-09-15 01:00:08', 'Full HD webcam with autofocus and dual microphones for video calls.', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04', 'Full HD Webcam', 89.00, 31),
                    (20, 'Gaming', 'Streaming', '2026-09-15 01:00:09', 'Compact streaming light with adjustable brightness and a desk mount.', 'https://images.unsplash.com/photo-1593305841991-05c297ba4575', 'Streaming Key Light', 79.00, 26),
                    (21, 'Audio', 'Speakers', '2026-09-15 01:00:10', 'Wireless desktop speaker pair with rich stereo sound and compact styling.', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1', 'Wireless Desktop Speakers', 119.00, 22),
                    (22, 'Accessories', 'Chargers', '2026-09-15 01:00:11', 'Multi-port GaN charger for laptops, tablets, and phones.', 'https://images.unsplash.com/photo-1591290619762-c588e1b9d0e6', 'Multi-Port GaN Charger', 89.00, 37),
                    (23, 'Workspace', 'Lighting', '2026-09-15 01:00:12', 'Dimmable monitor light bar that reduces screen glare at night.', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', 'Monitor Light Bar', 59.00, 46),
                    (24, 'Components', 'Memory', '2026-09-15 01:00:13', 'Fast DDR5 desktop memory kit for multitasking and content creation.', 'https://images.unsplash.com/photo-1562976540-1502c2145186', 'DDR5 Memory Kit', 149.00, 28),
                    (25, 'Networking', 'Switches', '2026-09-15 01:00:14', 'Eight-port gigabit network switch with quiet, fanless operation.', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31', 'Gigabit Network Switch', 49.00, 33),
                    (26, 'Power', 'UPS Systems', '2026-09-15 01:00:15', 'Battery backup with surge protection for reliable workstation power.', 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e', 'Workstation UPS Backup', 189.00, 11);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM Products WHERE Id BETWEEN 11 AND 26;");
        }
    }
}
