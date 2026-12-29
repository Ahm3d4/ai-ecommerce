using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EcommerceApi.Migrations
{
    public partial class SeedGamingAndLifestyleProducts : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT IGNORE INTO Products
                    (Id, Category, Subcategory, CreatedAt, Description, ImageUrl, Name, Price, StockQuantity)
                VALUES
                    (27, 'Gaming', 'Consoles', '2026-10-09 09:00:00', 'Current-generation 4K gaming console with fast loading, HDR graphics, and a wireless controller.', 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db', 'PlayStation 5 Slim Console', 499.99, 14),
                    (28, 'Gaming', 'Consoles', '2026-10-09 09:00:01', 'Premium current-generation console with quick resume, 4K gaming, and a high-capacity SSD.', 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d', 'Xbox Series X Console', 499.99, 12),
                    (29, 'Gaming', 'Handhelds', '2026-10-09 09:00:02', 'Portable PC gaming handheld with a high-refresh display, ergonomic controls, and expandable storage.', 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf', 'Steam Deck OLED', 549.00, 18),
                    (30, 'Gaming', 'Handhelds', '2026-10-09 09:00:03', 'Hybrid handheld and living-room console with detachable controllers and a bright OLED screen.', 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e', 'Nintendo Switch OLED', 349.99, 21),
                    (31, 'Gaming', 'Controllers', '2026-10-09 09:00:04', 'Wireless pro controller with adjustable triggers, rear paddles, and swappable thumbsticks.', 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08', 'Xbox Elite Wireless Controller', 179.99, 25),
                    (32, 'Gaming', 'Racing Gear', '2026-10-09 09:00:05', 'Force-feedback racing wheel and pedal set for realistic driving simulation on PC and console.', 'https://images.unsplash.com/photo-1593118247619-e2d6f056869e', 'Logitech G923 Racing Wheel', 299.99, 9),
                    (33, 'Gaming', 'VR & AR', '2026-10-09 09:00:06', 'Standalone virtual reality headset with room-scale tracking and an immersive mixed-reality experience.', 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac', 'Meta Quest 3 VR Headset', 499.99, 11),
                    (34, 'Gaming', 'Gaming Chairs', '2026-10-09 09:00:07', 'Adjustable racing-style chair with reclining backrest, lumbar support, and memory-foam cushion.', 'https://images.unsplash.com/photo-1616627561950-9f746e7882b7', 'Secretlab TITAN Evo Gaming Chair', 549.00, 8),
                    (35, 'PC Components', 'Graphics Cards', '2026-10-09 09:00:08', 'High-end graphics card for 4K gaming, ray tracing, and demanding creative applications.', 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 'NVIDIA GeForce RTX 4070 Super', 599.99, 10),
                    (36, 'PC Components', 'Processors', '2026-10-09 09:00:09', 'High-performance desktop processor with hybrid cores for gaming, streaming, and productivity.', 'https://images.unsplash.com/photo-1555617981-dac3880eac6e', 'Intel Core i7 Desktop Processor', 379.99, 17),
                    (37, 'PC Components', 'Motherboards', '2026-10-09 09:00:10', 'Modern ATX gaming motherboard with Wi-Fi, DDR5 support, and high-speed expansion slots.', 'https://images.unsplash.com/photo-1518770660439-4636190af475', 'MSI B650 Gaming Motherboard', 189.99, 13),
                    (38, 'PC Components', 'PC Cases', '2026-10-09 09:00:11', 'Airflow-focused mid-tower PC case with tempered glass and support for large graphics cards.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c', 'NZXT H7 Flow PC Case', 129.99, 20),
                    (39, 'PC Components', 'Cooling', '2026-10-09 09:00:12', '240mm all-in-one liquid CPU cooler with addressable RGB lighting and quiet pump operation.', 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 'Corsair iCUE 240mm AIO Cooler', 129.99, 16),
                    (40, 'PC Components', 'Storage Drives', '2026-10-09 09:00:13', 'Fast 2TB NVMe solid-state drive for game libraries, operating systems, and content projects.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b', 'Samsung 990 Pro 2TB SSD', 169.99, 32),
                    (41, 'PC Components', 'Power Supplies', '2026-10-09 09:00:14', 'Fully modular 850W power supply with high efficiency and modern graphics card connectors.', 'https://images.unsplash.com/photo-1624705002806-5d72df19c3ad', 'Corsair RM850x Power Supply', 149.99, 15),
                    (42, 'Peripherals', 'Gaming Keyboards', '2026-10-09 09:00:15', 'Wireless RGB mechanical keyboard with hot-swappable switches and a compact 75 percent layout.', 'https://images.unsplash.com/photo-1595225476474-87563907a212', 'Razer BlackWidow V4 Pro Keyboard', 229.99, 24),
                    (43, 'Peripherals', 'Gaming Mice', '2026-10-09 09:00:16', 'Lightweight wireless esports mouse with a high-precision sensor and low-latency connection.', 'https://images.unsplash.com/photo-1527814050087-3793815479db', 'Logitech G Pro X Superlight 2', 159.99, 29),
                    (44, 'Peripherals', 'Mouse Pads', '2026-10-09 09:00:17', 'Large water-resistant gaming mouse mat with a smooth surface and stitched anti-fray edges.', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7', 'SteelSeries QcK XXL Mouse Pad', 39.99, 46),
                    (45, 'Displays', 'Gaming Monitors', '2026-10-09 09:00:18', '27-inch QHD OLED gaming monitor with a 240Hz refresh rate and adaptive sync.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf', 'Alienware 27 QD-OLED Monitor', 899.99, 7),
                    (46, 'Displays', 'TVs', '2026-10-09 09:00:19', '55-inch 4K OLED smart TV with low-latency game mode and variable refresh rate.', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1', 'LG C4 OLED 55-inch TV', 1299.99, 6),
                    (47, 'Audio', 'Gaming Headsets', '2026-10-09 09:00:20', 'Wireless gaming headset with spatial audio, a flip-to-mute microphone, and all-day battery life.', 'https://images.unsplash.com/photo-1599669454699-248893623440', 'SteelSeries Arctis Nova 7 Headset', 179.99, 22),
                    (48, 'Audio', 'Wireless Headphones', '2026-10-09 09:00:21', 'Premium over-ear headphones with active noise cancellation and multipoint Bluetooth.', 'https://images.unsplash.com/photo-1546435770-a3e426bf472b', 'Sony WH-1000XM5 Headphones', 349.99, 19),
                    (49, 'Streaming', 'Capture Cards', '2026-10-09 09:00:22', '4K capture card with low-latency passthrough for console streaming and recording.', 'https://images.unsplash.com/photo-1593305841991-05c297ba4575', 'Elgato 4K X Capture Card', 229.99, 12),
                    (50, 'Streaming', 'Stream Decks', '2026-10-09 09:00:23', 'Programmable streaming control pad for scenes, audio, apps, and smart-home actions.', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f', 'Elgato Stream Deck MK.2', 149.99, 18),
                    (51, 'Streaming', 'Lighting', '2026-10-09 09:00:24', 'Dimmable key light with adjustable color temperature for streaming, calls, and photography.', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3', 'Elgato Key Light Air', 129.99, 23),
                    (52, 'Networking', 'Routers', '2026-10-09 09:00:25', 'Wi-Fi 7 mesh router system built for high-bandwidth gaming, streaming, and connected homes.', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31', 'TP-Link Wi-Fi 7 Mesh System', 399.99, 10),
                    (53, 'Smart Home', 'Smart Lights', '2026-10-09 09:00:26', 'Color-changing smart light strip with app control, music sync, and voice assistant support.', 'https://images.unsplash.com/photo-1558008258-3256797b43f3', 'Philips Hue Lightstrip Starter Kit', 89.99, 34),
                    (54, 'Smart Home', 'Security Cameras', '2026-10-09 09:00:27', 'Indoor security camera with 2K video, motion alerts, two-way audio, and privacy shutter.', 'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb', 'Google Nest Indoor Camera', 99.99, 27),
                    (55, 'Accessories', 'Controller Accessories', '2026-10-09 09:00:28', 'Charging station that stores and charges two wireless console controllers at once.', 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08', 'PlayStation DualSense Charging Station', 29.99, 41),
                    (56, 'Accessories', 'Docks', '2026-10-09 09:00:29', 'USB-C dock with HDMI, Ethernet, card readers, and power delivery for gaming laptops.', 'https://images.unsplash.com/photo-1625842268584-8f3296236761', 'Anker 575 USB-C Docking Station', 99.99, 26),
                    (57, 'Workspace', 'Desks', '2026-10-09 09:00:30', 'Electric standing desk with programmable height presets and a cable-management tray.', 'https://images.unsplash.com/photo-1593640495253-23196b27a87f', 'FlexiSpot E7 Standing Desk', 499.99, 9),
                    (58, 'Workspace', 'Lighting', '2026-10-09 09:00:31', 'Monitor-mounted bias lighting that reduces eye strain and adds customizable ambient color.', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', 'BenQ ScreenBar Halo', 179.99, 14);
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM Products WHERE Id BETWEEN 27 AND 58;");
        }
    }
}
