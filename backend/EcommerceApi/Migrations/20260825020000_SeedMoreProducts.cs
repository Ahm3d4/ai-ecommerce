using System;
using EcommerceApi.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EcommerceApi.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20260825020000_SeedMoreProducts")]
    public partial class SeedMoreProducts : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT IGNORE INTO Products (Id, Category, CreatedAt, Description, ImageUrl, Name, Price, StockQuantity)
                VALUES
                (3, 'Peripherals', '2026-08-25 02:00:00', '27-inch 4K IPS display with 144Hz refresh rate and USB-C connectivity.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf', '4K Gaming Monitor', 549.00, 18),
                (4, 'Audio', '2026-08-25 02:00:01', 'Wireless noise-cancelling headset with a detachable boom microphone.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e', 'Studio Wireless Headset', 229.00, 35),
                (5, 'Gaming', '2026-08-25 02:00:02', 'Programmable wireless controller with textured grips and adjustable triggers.', 'https://images.unsplash.com/photo-1592840496694-26d035b52b48', 'Pro Wireless Controller', 149.00, 42),
                (6, 'Accessories', '2026-08-25 02:00:03', '100W USB-C charging dock with dual display support and Ethernet.', 'https://images.unsplash.com/photo-1625842268584-8f3296236761', 'USB-C Workstation Dock', 189.00, 27),
                (7, 'Workspace', '2026-08-25 02:00:04', 'Low-profile aluminum laptop stand with adjustable viewing angles.', 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2', 'Adjustable Laptop Stand', 79.00, 64),
                (8, 'Peripherals', '2026-08-25 02:00:05', 'Compact tenkeyless keyboard with tactile switches and white backlighting.', 'https://images.unsplash.com/photo-1595225476474-87563907a212', 'Compact Tactile Keyboard', 119.00, 51),
                (9, 'Audio', '2026-08-25 02:00:06', 'Compact desktop speakers with clear stereo sound and a dedicated bass control.', 'https://images.unsplash.com/photo-1545454675-3531b543be5d', 'Desktop Stereo Speakers', 99.00, 29),
                (10, 'Gaming', '2026-08-25 02:00:07', 'Ergonomic gaming desk with cable management and a durable carbon-fiber surface.', 'https://images.unsplash.com/photo-1593640495253-23196b27a87f', 'Performance Gaming Desk', 399.00, 12);
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM Products WHERE Id BETWEEN 3 AND 10;");
        }
    }
}