using EcommerceApi.Models;
using Microsoft.EntityFrameworkCore;

namespace EcommerceApi.Data;

public static class CatalogSeeder
{
    public static void SeedProducts(AppDbContext db)
    {
        // Define all 17 subcategories with at least 10 real-world, authentic products each (170 total)
        var realProducts = new List<Product>
        {
            // ==========================================
            // CATEGORY: Devices -> Subcategory: Laptops (10 items)
            // ==========================================
            new Product
            {
                Name = "Apple MacBook Pro 16\" M3 Max",
                Description = "16.2-inch Liquid Retina XDR display, Apple M3 Max 16-core CPU, 40-core GPU, 36GB Unified Memory, 1TB SSD storage.",
                Price = 3499.00m,
                StockQuantity = 14,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Zephyrus G16 OLED",
                Description = "Ultra-slim 16\" 2.5K 240Hz OLED gaming laptop, Intel Core Ultra 9 185H, NVIDIA GeForce RTX 4080 12GB, 32GB LPDDR5X, 1TB PCIe 4.0 SSD.",
                Price = 2699.99m,
                StockQuantity = 18,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Blade 16 Dual-Mode Mini-LED",
                Description = "World's first dual-mode Mini-LED display (UHD+ 120Hz / FHD+ 240Hz), Intel Core i9-14900HX, RTX 4090 16GB, 32GB DDR5, 2TB SSD.",
                Price = 3799.99m,
                StockQuantity = 8,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lenovo Legion Pro 7i Gen 9",
                Description = "16\" WQXGA 240Hz IPS gaming laptop, Intel Core i9-14900HX, NVIDIA GeForce RTX 4080, 32GB DDR5-5600, 1TB SSD, Legion Coldfront vapor chamber.",
                Price = 2449.00m,
                StockQuantity = 22,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Dell XPS 16 OLED",
                Description = "16.3\" 4K+ OLED InfinityEdge touch display, Intel Core Ultra 7 155H, NVIDIA GeForce RTX 4060, 32GB LPDDR5x, 1TB NVMe SSD.",
                Price = 2399.00m,
                StockQuantity = 16,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Apple MacBook Air 13\" M3",
                Description = "13.6\" Liquid Retina display, Apple M3 8-core CPU, 10-core GPU, 16GB Unified Memory, 512GB SSD storage, midnight finish.",
                Price = 1299.00m,
                StockQuantity = 35,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI Titan 18 HX Dragon Edition",
                Description = "18\" 4K 120Hz Mini-LED display, Intel Core i9-14900HX, RTX 4090 16GB (175W TGP), 128GB DDR5 RAM, 4TB RAID 0 SSD, Cherry MX mechanical keys.",
                Price = 4999.99m,
                StockQuantity = 5,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS TUF Gaming A15",
                Description = "15.6\" FHD 144Hz IPS display, AMD Ryzen 7 7735HS, NVIDIA GeForce RTX 4060 8GB, 16GB DDR5, 512GB PCIe SSD, military-grade durability.",
                Price = 1099.99m,
                StockQuantity = 28,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Alienware m16 R2 Gaming Laptop",
                Description = "16\" QHD+ 240Hz display, Intel Core Ultra 7 155H, NVIDIA GeForce RTX 4070, 16GB DDR5 RAM, 1TB NVMe SSD, Stealth Mode button.",
                Price = 1899.99m,
                StockQuantity = 19,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Acer Predator Helios 16",
                Description = "16\" WQXGA 240Hz 500 nits IPS, Intel Core i7-14700HX, NVIDIA GeForce RTX 4070, 16GB DDR5, 1TB SSD, 5th Gen AeroBlade 3D fan cooling.",
                Price = 1699.99m,
                StockQuantity = 24,
                Category = "Devices",
                Subcategory = "Laptops",
                ImageUrl = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Devices -> Subcategory: Gaming Desktops (10 items)
            // ==========================================
            new Product
            {
                Name = "Alienware Aurora R16 Liquid Cooled",
                Description = "Intel Core i9-14900KF 24-core, NVIDIA GeForce RTX 4090 24GB, 64GB DDR5 5600MHz, 2TB NVMe M.2 SSD, 1000W Platinum PSU, Legend 3 chassis.",
                Price = 3699.99m,
                StockQuantity = 11,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "HP OMEN 45L Cryo Chamber Desktop",
                Description = "Patented Cryo Chamber external AIO cooling, Intel Core i9-13900K, RTX 4090 24GB, 64GB HyperX RGB DDR5, 2TB WD_Black NVMe SSD, 1200W PSU.",
                Price = 3899.00m,
                StockQuantity = 9,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Vengeance i7500",
                Description = "Intel Core i7-14700K liquid-cooled, NVIDIA GeForce RTX 4070 Ti Super 16GB, 32GB Vengeance RGB DDR5, 2TB NVMe SSD, Corsair 4000D Airflow case.",
                Price = 2499.99m,
                StockQuantity = 17,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Strix G16CHR Battlestation",
                Description = "Intel Core i7-14700F, NVIDIA GeForce RTX 4070 12GB, 32GB DDR5, 1TB PCIe 4.0 SSD, Aura Sync RGB lighting, built-in headset hanger.",
                Price = 1799.00m,
                StockQuantity = 21,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lenovo Legion Tower 7i Gen 8",
                Description = "Intel Core i9-14900KF, NVIDIA GeForce RTX 4080 Super 16GB, 32GB DDR5 5600, 1TB SSD, 360mm liquid cooler, toolless tempered glass chassis.",
                Price = 2799.99m,
                StockQuantity = 15,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "NZXT Player: Three Prime",
                Description = "Intel Core i9-14900KF, GeForce RTX 4090 24GB, Kraken Elite 360 RGB LCD AIO, 64GB DDR5, 2TB NVMe SSD, H9 Elite dual-chamber panoramic glass case.",
                Price = 3999.00m,
                StockQuantity = 7,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI MEG Trident X2",
                Description = "Intel Core i9-14900KF, RTX 4090 24GB, 64GB DDR5, 2TB SSD, innovative front HMI touchscreen display for system telemetry and tuning.",
                Price = 4299.99m,
                StockQuantity = 6,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "CyberPowerPC Gamer Supreme Liquid Cool",
                Description = "AMD Ryzen 7 7800X3D 8-Core, NVIDIA GeForce RTX 4070 Super 12GB, 32GB DDR5, 2TB PCIe 4.0 SSD, 240mm AIO liquid cooler, panoramic tempered glass.",
                Price = 1699.99m,
                StockQuantity = 26,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "iBUYPOWER Y70 Touch Infinite",
                Description = "HYTE Y70 Touch chassis with integrated 4K 60Hz capacitive display, Intel Core i9-14900KF, RTX 4080 Super, 32GB RGB DDR5, 2TB NVMe SSD.",
                Price = 3199.00m,
                StockQuantity = 10,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Origin PC Chronos Small Form Factor",
                Description = "Mini-ITX compact powerhouse, AMD Ryzen 9 7950X3D, NVIDIA GeForce RTX 4080 16GB, 64GB DDR5, 2TB NVMe SSD, Corsair SF750 Platinum PSU.",
                Price = 3299.99m,
                StockQuantity = 8,
                Category = "Devices",
                Subcategory = "Gaming Desktops",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Devices -> Subcategory: Consoles (10 items)
            // ==========================================
            new Product
            {
                Name = "Sony PlayStation 5 Slim Disc Edition",
                Description = "Ultra-high speed 1TB SSD, 4K gaming at up to 120 FPS, ray tracing, Tempest 3D AudioTech, DualSense wireless controller with haptics.",
                Price = 499.99m,
                StockQuantity = 45,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Sony PlayStation 5 Pro Console",
                Description = "Advanced Ray Tracing architecture, PlayStation Spectral Super Resolution (PSSR) AI upscaling, 2TB custom SSD, 4K 60FPS fidelity mode gaming.",
                Price = 699.99m,
                StockQuantity = 20,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Microsoft Xbox Series X 1TB",
                Description = "12 teraflops of raw graphic processing power, 1TB NVMe SSD, True 4K gaming at up to 120 FPS, Quick Resume, Xbox Velocity Architecture.",
                Price = 499.99m,
                StockQuantity = 38,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Microsoft Xbox Series S 1TB All-Digital",
                Description = "Carbon Black finish, 1TB internal SSD, all-digital next-gen performance, 120 FPS gaming, DirectX ray tracing, variable refresh rate.",
                Price = 349.99m,
                StockQuantity = 40,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Nintendo Switch OLED Model",
                Description = "Vibrant 7-inch OLED screen, wide adjustable tabletop stand, dock with wired LAN port, 64GB internal storage, enhanced audio speakers.",
                Price = 349.99m,
                StockQuantity = 52,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Nintendo Switch Lite Turquoise",
                Description = "Compact, lightweight dedicated handheld console with integrated controls, compatible with all handheld Nintendo Switch game libraries.",
                Price = 199.99m,
                StockQuantity = 48,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Valve Steam Deck OLED 512GB",
                Description = "7.4\" 90Hz HDR OLED display, custom AMD APU, 16GB LPDDR5 RAM, 512GB NVMe SSD, Wi-Fi 6E, 50Wh battery with 3-12 hour life.",
                Price = 549.00m,
                StockQuantity = 30,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1612287232202-cc9e8b79e7e5?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Ally X Handheld Gaming PC",
                Description = "AMD Ryzen Z1 Extreme, 24GB LPDDR5X-7500 RAM, 1TB M.2 2280 NVMe SSD, 7\" FHD 120Hz VRR touch display, massive 80Wh battery.",
                Price = 799.99m,
                StockQuantity = 25,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lenovo Legion Go Handheld",
                Description = "8.8\" QHD+ (2560x1600) 144Hz IPS display, AMD Ryzen Z1 Extreme, 16GB RAM, 512GB SSD, detachable TrueStrike controllers with FPS mouse mode.",
                Price = 699.99m,
                StockQuantity = 18,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI Claw A1M Handheld Console",
                Description = "Intel Core Ultra 7 155H with Intel Arc Graphics, 16GB LPDDR5, 512GB NVMe SSD, 7\" FHD 120Hz VRR display, Hall effect sensor sticks and triggers.",
                Price = 649.99m,
                StockQuantity = 15,
                Category = "Devices",
                Subcategory = "Consoles",
                ImageUrl = "https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Peripherals -> Subcategory: Mice (10 items)
            // ==========================================
            new Product
            {
                Name = "Logitech G Pro X Superlight 2",
                Description = "Hero 2 32K DPI sensor, LIGHTFORCE optical-mechanical hybrid switches, 60g ultralight design, true 4000Hz polling rate via Lightspeed.",
                Price = 159.99m,
                StockQuantity = 42,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer DeathAdder V3 Pro Wireless",
                Description = "Focus Pro 30K Optical Sensor, 63g ergonomic lightweight form, Gen-3 Optical Mouse Switches, up to 90 hours battery, USB-C fast charging.",
                Price = 149.99m,
                StockQuantity = 38,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Viper V3 Pro Esports Mouse",
                Description = "Focus Pro 35K Gen-2 sensor, 54g symmetrical esports design, 8000Hz wireless polling rate included via HyperPolling dongle.",
                Price = 159.99m,
                StockQuantity = 29,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1626218174358-7769486c4b79?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Logitech MX Master 3S Productivity Mouse",
                Description = "8000 DPI Darkfield glass tracking, Quiet Click switches, electromagnetic MagSpeed scrolling wheel, Bluetooth & Logi Bolt wireless.",
                Price = 99.99m,
                StockQuantity = 50,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1629429408209-1f912961dbd8?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "SteelSeries Aerox 3 Wireless",
                Description = "68g ultra-lightweight water-resistant honeycomb shell (IP54 AquaBarrier), TrueMove Air 18K optical sensor, 200 hours battery life.",
                Price = 99.99m,
                StockQuantity = 33,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ZOWIE EC2-CW Wireless Esports Mouse",
                Description = "Signature ZOWIE asymmetrical ergonomic shape, 24-step optical scroll wheel, driverless plug-and-play design with anti-interference receiver.",
                Price = 149.99m,
                StockQuantity = 24,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Finalmouse UltralightX Lion",
                Description = "Carbon fiber composite honeycomb structure, 31-gram featherweight chassis, Cheetah/Lion medium shape, wireless up to 4000Hz.",
                Price = 189.00m,
                StockQuantity = 12,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Glorious Model O 2 Wireless",
                Description = "BAMF 2.0 26K optical sensor, 68g lightweight ambidextrous shell, friction-free G-Skates virgin PTFE feet, 2.4GHz and Bluetooth 5.2.",
                Price = 79.99m,
                StockQuantity = 45,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1563297007-0686b7003af7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Pulsar X2V2 Wireless Gaming Mouse",
                Description = "53g ultra-lightweight symmetrical solid shell, PixArt PAW3395 26K optical sensor, optical dustproof switches, 4K polling compatible.",
                Price = 99.95m,
                StockQuantity = 36,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1605773527852-c546a8584ea3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Darkstar Wireless MMO Mouse",
                Description = "15 programmable buttons including unique side cluster, sub-1ms Slipstream wireless, Marksman 26K DPI sensor, aluminum scroll wheel.",
                Price = 139.99m,
                StockQuantity = 27,
                Category = "Peripherals",
                Subcategory = "Mice",
                ImageUrl = "https://images.unsplash.com/photo-1613141411244-0e4ac259d217?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Peripherals -> Subcategory: Keyboards (10 items)
            // ==========================================
            new Product
            {
                Name = "Wooting 60HE+ Analog Mechanical Keyboard",
                Description = "Hall effect magnetic Lekker switches, Rapid Trigger continuous actuation from 0.1mm to 4.0mm, per-key RGB, web-based Wootility.",
                Price = 174.99m,
                StockQuantity = 25,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Keychron Q1 Max Wireless 75%",
                Description = "Full CNC machined 6063 aluminum body, acoustic double-gasket mount, QMK/VIA programmable, 2.4GHz wireless & Bluetooth, Gateron Jupiter switches.",
                Price = 219.00m,
                StockQuantity = 20,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Azoth 75% Custom Keyboard",
                Description = "Silicone gasket mount with 3 dampening layers, hot-swappable ROG NX pre-lubed switches, 2-inch OLED display screen, three-way control knob.",
                Price = 249.99m,
                StockQuantity = 19,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Huntsman V3 Pro TKL",
                Description = "Gen-2 Analog Optical Switches, Rapid Trigger mode with adjustable 0.1-4.0mm actuation, textured double-shot PBT keycaps, multi-function digital dial.",
                Price = 219.99m,
                StockQuantity = 31,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1563297007-0686b7003af7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "SteelSeries Apex Pro TKL Gen 3",
                Description = "OmniPoint 3.0 adjustable hyper-magnetic switches, rapid trigger, OLED smart display for game alerts, aircraft-grade aluminum top plate.",
                Price = 219.99m,
                StockQuantity = 26,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1541140532154-b024d705b909?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair K70 MAX RGB Magnetic-Mechanical",
                Description = "CORSAIR MGX magnetic switches with dual-point actuation, 8000Hz hyper-polling via AXON, memory foam palm rest, sound-dampening acoustic layers.",
                Price = 229.99m,
                StockQuantity = 22,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Logitech G915 LIGHTSPEED Wireless",
                Description = "Ultra-thin aircraft-grade aluminum top case, low-profile GL Tactile mechanical switches, LIGHTSYNC per-key RGB, 30-hour battery life.",
                Price = 199.99m,
                StockQuantity = 28,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1598986646512-9330bcc4c0dc?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Ducky One 3 TKL Pure White",
                Description = "QUACK Mechanics design, hot-swappable Kailh sockets, Cherry MX Brown tactile switches, dual-layer sound EVA dampener, true seamless PBT keycaps.",
                Price = 129.00m,
                StockQuantity = 34,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "NuPhy Air75 V2 Low-Profile Wireless",
                Description = "75% ultra-slim compact keyboard, Gateron Low-Profile 2.0 switches, 1000Hz polling rate via 2.4GHz, QMK/VIA firmware, Mac & Windows support.",
                Price = 119.95m,
                StockQuantity = 30,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Epomaker RT100 Retro Keyboard",
                Description = "Retro 97-key gasket-mounted layout, custom smart mini TV display for CPU temperature and time, Sea Salt linear switches, multi-device knob.",
                Price = 105.99m,
                StockQuantity = 25,
                Category = "Peripherals",
                Subcategory = "Keyboards",
                ImageUrl = "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Peripherals -> Subcategory: Mouse Pads (10 items)
            // ==========================================
            new Product
            {
                Name = "Artisan Hayate Otsu FX Soft XL",
                Description = "Legendary Japanese competitive gaming surface, refined jacquard weave for balanced dynamic and stopping power, non-slip porous rubber base.",
                Price = 69.99m,
                StockQuantity = 35,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Artisan Zero FX XSoft XL Black",
                Description = "Premier Japanese micro-weave cloth mouse pad offering unrivaled control, anti-slip closed cell foam base, precision stitched borders.",
                Price = 74.99m,
                StockQuantity = 28,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1626218174358-7769486c4b79?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "SteelSeries QcK Heavy XXL",
                Description = "Extra thick 6mm non-slip rubber base eliminates unwanted desk unevenness, micro-woven cloth optimized for low and high DPI mouse tracking.",
                Price = 39.99m,
                StockQuantity = 60,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Strider Chroma Extended",
                Description = "Hybrid soft/hard weave surface for fast glide and crisp stopping power, 19 individually customizable Razer Chroma RGB lighting zones.",
                Price = 129.99m,
                StockQuantity = 22,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Logitech G640 Large Cloth Gaming Pad",
                Description = "Moderate surface friction designed for low-DPI targeting, uniform surface texture matched to Logitech G mouse sensors, 400x460mm.",
                Price = 39.99m,
                StockQuantity = 45,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lethal Gaming Gear Saturn Pro XL",
                Description = "Premium Japanese Poron base for absolute desk lock, smooth textured surface with high stopping power for tactical FPS shooters.",
                Price = 59.95m,
                StockQuantity = 30,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1563297007-0686b7003af7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ZOWIE G-SR II Esports Mouse Pad",
                Description = "Updated humidity-resistant comfort cloth weave, consistent uniform glide across temperature changes, 100% flat rubber base.",
                Price = 44.99m,
                StockQuantity = 40,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1605773527852-c546a8584ea3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair MM350 PRO Premium Extended XL",
                Description = "Spill-proof micro-weave cloth with stain-resistant coating, 930mm x 400mm desk coverage, 5mm plush construction for wrist comfort.",
                Price = 49.99m,
                StockQuantity = 55,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1613141411244-0e4ac259d217?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "BenQ Zowie G-SR-SE Gris",
                Description = "Color-printed esports cloth pad with smoother glide and reduced initial friction, stitched anti-fray edging, 470x390mm size.",
                Price = 44.99m,
                StockQuantity = 32,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1629429408209-1f912961dbd8?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "SkyPAD 3.0 XL Glass Gaming Mouse Pad",
                Description = "Precision tempered glass surface offering near-zero friction, micro-textured treatment for optical tracking, completely wear-proof.",
                Price = 119.00m,
                StockQuantity = 18,
                Category = "Peripherals",
                Subcategory = "Mouse Pads",
                ImageUrl = "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Peripherals -> Subcategory: Controllers (10 items)
            // ==========================================
            new Product
            {
                Name = "Sony DualSense Edge Wireless Controller",
                Description = "Ultra-customizable PS5/PC controller, swappable analog stick modules, remappable back buttons, adjustable trigger stops, braided USB-C cable.",
                Price = 199.99m,
                StockQuantity = 30,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Microsoft Xbox Elite Wireless Series 2",
                Description = "Adjustable-tension thumbsticks, wrap-around rubberized grip, hair trigger locks, 4 interchangeable paddles, 40 hours battery life.",
                Price = 179.99m,
                StockQuantity = 34,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Xbox Wireless Controller Robot White",
                Description = "Refined geometry, hybrid D-pad, textured grip on triggers and bumpers, dedicated Share button, 3.5mm audio jack, Bluetooth connectivity.",
                Price = 59.99m,
                StockQuantity = 65,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Sony DualSense Midnight Black",
                Description = "Dynamic haptic feedback, immersive adaptive triggers, built-in microphone and headset jack, signature ergonomic PlayStation layout.",
                Price = 74.99m,
                StockQuantity = 58,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Flydigi Vader 4 Pro Controller",
                Description = "Force feedback triggers, Hall effect alloy joysticks with adjustable tension wheel, 1000Hz wireless polling rate, mechanical micro-switch buttons.",
                Price = 89.99m,
                StockQuantity = 26,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "8BitDo Ultimate Bluetooth Controller with Dock",
                Description = "Hall effect anti-drift sensing joysticks, 2.4GHz USB adapter and Bluetooth, custom profile switch button, multifunction charging dock.",
                Price = 69.99m,
                StockQuantity = 45,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Nintendo Switch Pro Controller",
                Description = "Premium grip design, motion controls, HD rumble feedback, built-in amiibo NFC reader functionality, up to 40 hours wireless playtime.",
                Price = 69.99m,
                StockQuantity = 50,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Scuf Envision Pro PC Controller",
                Description = "Engineered specifically for PC gamers, 5 programmable G-keys, instant mechanical trigger switches, side action buttons, Corsair iCUE integration.",
                Price = 179.99m,
                StockQuantity = 22,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Wolverine V2 Pro Wireless",
                Description = "Officially licensed PlayStation/PC competitive controller, Razer Mecha-Tactile action buttons, 8-way microswitch D-pad, 6 remappable bumpers.",
                Price = 249.99m,
                StockQuantity = 17,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1612287232202-cc9e8b79e7e5?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "GameSir G7 SE Wired Controller",
                Description = "Officially licensed for Xbox, Hall effect magnetic joysticks and triggers, quick-latch back button locks, 3.5mm audio jack with mic mute button.",
                Price = 44.99m,
                StockQuantity = 52,
                Category = "Peripherals",
                Subcategory = "Controllers",
                ImageUrl = "https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: GPUs (10 items)
            // ==========================================
            new Product
            {
                Name = "ASUS ROG Strix GeForce RTX 4090 OC",
                Description = "24GB GDDR6X, Ada Lovelace architecture, 3.5-slot axial-tech fan design, vented exoskeleton frame, dual BIOS, patented vapor chamber.",
                Price = 1999.99m,
                StockQuantity = 10,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI GeForce RTX 4080 Super Suprim X",
                Description = "16GB GDDR6X 256-bit, TRI FROZR 3S thermal design, TORX FAN 5.0, brushed aluminum shroud, vapor chamber baseplate, extreme overclocking profile.",
                Price = 1149.99m,
                StockQuantity = 15,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Gigabyte GeForce RTX 4070 Ti Super Gaming OC",
                Description = "16GB GDDR6X, WINDFORCE cooling system, three 90mm unique blade fans, alternate spinning, screen cooling, dual BIOS, RGB Fusion.",
                Price = 849.99m,
                StockQuantity = 22,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Sapphire Nitro+ AMD Radeon RX 7900 XTX",
                Description = "24GB GDDR6 384-bit memory, RDNA 3 compute architecture, Vapor-X cooling chamber, wave fin design, integrated ARGB light strip.",
                Price = 1049.99m,
                StockQuantity = 14,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS TUF Gaming GeForce RTX 4070 Super",
                Description = "12GB GDDR6X, military-grade capacitors, dual ball bearing axial-tech fans, vented metal backplate, 0dB quiet ambient technology.",
                Price = 649.99m,
                StockQuantity = 28,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "PowerColor Red Devil AMD Radeon RX 7800 XT",
                Description = "16GB GDDR6 256-bit, triple ring-fan design, 8 composite nickel-plated copper heatpipes, 14-phase VRM power delivery, reinforced backplate.",
                Price = 549.99m,
                StockQuantity = 20,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "PNY GeForce RTX 4060 Ti 16GB XLR8",
                Description = "16GB GDDR6 expanded frame buffer for high-texture 1080p and 1440p gaming, dual fan cooling, Epic-X RGB lighting, compact dual-slot design.",
                Price = 449.99m,
                StockQuantity = 32,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "XFX Speedster MERC310 Radeon RX 7900 XT",
                Description = "20GB GDDR6, cast aluminum shroud, vapor chamber base, 13-blade fans, dual BIOS switch, high-flow bracket for optimal exhaust.",
                Price = 729.99m,
                StockQuantity = 18,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Intel Arc A770 Limited Edition",
                Description = "16GB GDDR6 256-bit, Intel Xe HPG architecture, hardware ray tracing units, dedicated XMX AI engines for XeSS super-sampling.",
                Price = 319.99m,
                StockQuantity = 25,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ZOTAC Gaming GeForce RTX 4060 Twin Edge",
                Description = "8GB GDDR6, compact small form factor (SFF) friendly length, IceStorm 2.0 dual cooling, FREEZE fan stop, metal wraparound backplate.",
                Price = 299.99m,
                StockQuantity = 40,
                Category = "PC Components",
                Subcategory = "GPUs",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: CPUs (10 items)
            // ==========================================
            new Product
            {
                Name = "AMD Ryzen 7 7800X3D Desktop Processor",
                Description = "8 cores, 16 threads, 104MB 3D V-Cache, up to 5.0GHz max boost, Socket AM5, DDR5 and PCIe 5.0 support, the undisputed champion of gaming CPUs.",
                Price = 449.00m,
                StockQuantity = 35,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "AMD Ryzen 9 7950X3D Flagship CPU",
                Description = "16 cores, 32 threads, 144MB total cache, up to 5.7GHz boost, Socket AM5, unrivaled enthusiast performance across gaming and rendering.",
                Price = 649.00m,
                StockQuantity = 18,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Intel Core i9-14900K Desktop Processor",
                Description = "24 cores (8 P-cores + 16 E-cores), 32 threads, up to 6.0GHz with Intel Thermal Velocity Boost, LGA1700, unlocked for extreme overclocking.",
                Price = 549.99m,
                StockQuantity = 22,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Intel Core i7-14700K 20-Core Processor",
                Description = "20 cores (8 P-cores + 12 E-cores), 28 threads, up to 5.6GHz boost, 33MB Intel Smart Cache, PCIe 5.0 & DDR5 support, outstanding all-rounder.",
                Price = 399.99m,
                StockQuantity = 30,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "AMD Ryzen 9 9950X Zen 5 Processor",
                Description = "16 cores, 32 threads, next-gen Zen 5 architecture, 5.7GHz max boost clock, 80MB cache, Socket AM5, ultimate productivity and multi-threading.",
                Price = 649.99m,
                StockQuantity = 14,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "AMD Ryzen 7 9700X Zen 5 CPU",
                Description = "8 cores, 16 threads, up to 5.5GHz boost, 40MB cache, ultra-efficient 65W TDP, cutting-edge IPC gains for competitive gaming.",
                Price = 359.00m,
                StockQuantity = 26,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "AMD Ryzen 5 7600X 6-Core CPU",
                Description = "6 cores, 12 threads, up to 5.3GHz boost, 38MB cache, AM5 socket, high-value entry point for next-gen DDR5 gaming platforms.",
                Price = 199.99m,
                StockQuantity = 45,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Intel Core i5-14600K Gaming Processor",
                Description = "14 cores (6 P-cores + 8 E-cores), 20 threads, up to 5.3GHz boost clock, 24MB cache, LGA1700, the sweet-spot gaming CPU from Intel.",
                Price = 299.99m,
                StockQuantity = 38,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Intel Core i5-13400F Budget Processor",
                Description = "10 cores (6 P-cores + 4 E-cores), 16 threads, up to 4.6GHz, 20MB cache, dedicated graphics required, unbeatable budget efficiency.",
                Price = 184.99m,
                StockQuantity = 50,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "AMD Ryzen 7 5700X3D AM4 Processor",
                Description = "8 cores, 16 threads, 100MB total 3D V-Cache, up to 4.1GHz boost, Socket AM4 drop-in upgrade for extending existing DDR4 battle stations.",
                Price = 209.00m,
                StockQuantity = 32,
                Category = "PC Components",
                Subcategory = "CPUs",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: Motherboards (10 items)
            // ==========================================
            new Product
            {
                Name = "ASUS ROG Crosshair X670E Hero",
                Description = "Socket AM5 ATX motherboard, 18+2 power stages, PCIe 5.0 slots, onboard Wi-Fi 6E, USB4 Type-C ports, Polymo dynamic I/O lighting.",
                Price = 649.99m,
                StockQuantity = 12,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI MEG Z790 Godlike MAX",
                Description = "Flagship E-ATX LGA1700 motherboard, 26+2 direct power phases, detachable M-Vision 4.5\" color touchscreen dashboard, Wi-Fi 7, 10G LAN.",
                Price = 1199.99m,
                StockQuantity = 5,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Strix Z790-E Gaming WiFi II",
                Description = "Intel LGA1700 ATX, 18+1+2 power stages, DDR5 8000+ (OC), PCIe 5.0 x16, five M.2 slots with heatsinks, Wi-Fi 7 with ASUS Q-Antenna.",
                Price = 479.99m,
                StockQuantity = 19,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Gigabyte X670 AORUS Elite AX",
                Description = "Socket AM5, Twin 16+2+2 digital VRM, 4x M.2 slots (1x PCIe 5.0), 2.5GbE LAN, AMD Wi-Fi 6E, EZ-Latch M.2 and PCIe mechanisms.",
                Price = 249.99m,
                StockQuantity = 28,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI MAG B650 Tomahawk WiFi",
                Description = "AM5 ATX gaming motherboard, 14+2+1 Duet Rail power system, DDR5 memory boost, 2.5G LAN, Lightning Gen 4 M.2 with Shield Frozr.",
                Price = 199.99m,
                StockQuantity = 40,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS TUF Gaming B760-Plus WiFi",
                Description = "LGA1700 ATX, 12+1 DrMOS power stages, DDR5 memory, PCIe 5.0 x16 slot, three PCIe 4.0 M.2 slots, Wi-Fi 6, Realtek 2.5Gb Ethernet.",
                Price = 189.99m,
                StockQuantity = 34,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASRock B650I Lightning WiFi Mini-ITX",
                Description = "Mini-ITX form factor for SFF builds, 8+2+1 Phase Dr.MOS power design, DDR5 7200+ (OC), 2x M.2 slots, Phantom Gaming 2.5G LAN, Wi-Fi 6E.",
                Price = 199.99m,
                StockQuantity = 20,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "NZXT N7 B650E Matte Black",
                Description = "Sleek full metal seamless cover design, AM5 PCIe 5.0 support, Wi-Fi 6E, integrated NZXT RGB and digital fan controller via CAM software.",
                Price = 319.99m,
                StockQuantity = 15,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Gigabyte B650 AORUS Elite AX V2",
                Description = "AM5 ATX, 12+2+2 phases digital power, advanced thermal armor, PCIe 5.0 M.2 slot, Wi-Fi 6E, Q-Flash Plus BIOS update without CPU.",
                Price = 219.99m,
                StockQuantity = 32,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ProArt Z790-Creator WiFi",
                Description = "Creator-focused LGA1700 ATX motherboard, dual Thunderbolt 4 USB-C ports, 10G & 2.5G dual Ethernet, PCIe 5.0, ProArt Creator Hub.",
                Price = 439.99m,
                StockQuantity = 14,
                Category = "PC Components",
                Subcategory = "Motherboards",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: Storage (10 items)
            // ==========================================
            new Product
            {
                Name = "Samsung 990 Pro 2TB PCIe 4.0 NVMe M.2",
                Description = "Sequential read speeds up to 7450 MB/s, sequential write up to 6900 MB/s, Samsung custom Pascal controller, 1200 TBW endurance.",
                Price = 179.99m,
                StockQuantity = 55,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Crucial T700 2TB PCIe 5.0 NVMe SSD",
                Description = "Blistering Gen5 speeds up to 12400 MB/s read and 11800 MB/s write, Micron 232-layer 3D TLC NAND, premium aluminum heatsink.",
                Price = 279.99m,
                StockQuantity = 24,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "WD_BLACK SN850X 4TB NVMe SSD",
                Description = "Massive 4TB PCIe Gen4 capacity, read speeds up to 7300 MB/s, Game Mode 2.0 with predictive loading, ideal for huge game libraries.",
                Price = 319.99m,
                StockQuantity = 18,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Seagate FireCuda 530 2TB with Heatsink",
                Description = "PCIe Gen4 speeds up to 7300 MB/s, industry-leading 2550 TBW endurance, anodized aluminum heatsink engineered for PC and PS5.",
                Price = 189.99m,
                StockQuantity = 30,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Kingston KC3000 2TB PCIe 4.0 NVMe",
                Description = "High-speed 7000 MB/s read/write, Phison E18 controller, low-profile graphene aluminum heat spreader for compact laptop and desktop installations.",
                Price = 159.99m,
                StockQuantity = 38,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Crucial P3 Plus 4TB PCIe 4.0 NVMe SSD",
                Description = "High-capacity budget NVMe SSD delivering up to 5000 MB/s read speeds, Micron Advanced 3D NAND, dynamic write acceleration.",
                Price = 239.99m,
                StockQuantity = 22,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Samsung 980 Pro 1TB with Heatsink",
                Description = "Seamless Sony PS5 compatible M.2 SSD, PCIe 4.0 x4 interface, speeds up to 7000 MB/s, integrated thermal dissipation shield.",
                Price = 109.99m,
                StockQuantity = 48,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Sabrent Rocket 4 Plus-G 2TB Gaming SSD",
                Description = "Optimized with O2 custom gaming firmware for Microsoft DirectStorage, sequential performance up to 7300 MB/s, high IOPS.",
                Price = 169.99m,
                StockQuantity = 26,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "TeamGroup T-Force Cardea A440 Pro 2TB",
                Description = "Extreme read speeds up to 7400 MB/s, patented dual heatsink setup (graphene pad or aluminum fin heatsink options included).",
                Price = 154.99m,
                StockQuantity = 32,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Samsung 870 EVO 2TB 2.5\" SATA III SSD",
                Description = "Industry standard 2.5\" SATA SSD for dependable secondary storage, 560 MB/s sequential reads, Intelligent TurboWrite technology.",
                Price = 169.99m,
                StockQuantity = 42,
                Category = "PC Components",
                Subcategory = "Storage",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: RAM (10 items)
            // ==========================================
            new Product
            {
                Name = "G.SKILL Trident Z5 RGB 32GB (2x16GB) DDR5-6400",
                Description = "CL32-39-39-102 low latency timings, Intel XMP 3.0 profile, sleek dual-texture aluminum heatspreader with fluid RGB lightbar.",
                Price = 139.99m,
                StockQuantity = 35,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Dominator Titanium RGB 64GB (2x32GB) DDR5-6000",
                Description = "Forged aluminum construction, 11 vibrant CAPELLIX RGB LEDs per module, patented DHX cooling, swappable top bar design.",
                Price = 319.99m,
                StockQuantity = 18,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "TeamGroup T-Force Delta RGB 32GB (2x16GB) DDR5-6000",
                Description = "CL30-36-36-76 tight timings, AMD EXPO & Intel XMP 3.0 certified, 120-degree ultra-wide angle RGB illumination, smart power management IC.",
                Price = 109.99m,
                StockQuantity = 44,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Vengeance RGB 32GB (2x16GB) DDR5-6000",
                Description = "CL36 latency, ten-zone dynamic RGB lighting, custom performance PCB, onboard voltage regulation for fine-tuned iCUE overclocking.",
                Price = 119.99m,
                StockQuantity = 50,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Kingston Fury Beast RGB 32GB (2x16GB) DDR5-5600",
                Description = "Patented Kingston FURY Infrared Sync Technology, aggressive low-profile black heat spreader, Plug N Play automatic overclocking.",
                Price = 104.99m,
                StockQuantity = 38,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "G.SKILL Ripjaws S5 32GB (2x16GB) DDR5-6000",
                Description = "Ultra-compact 33mm low-profile height for massive CPU air cooler clearance, matte black finish, high-grade hand-screened ICs.",
                Price = 99.99m,
                StockQuantity = 45,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Crucial Pro RAM 64GB (2x32GB) DDR5-5600",
                Description = "Universal plug-and-play DDR5 memory with sleek low-profile aluminum heat sink, Intel XMP 3.0 and AMD EXPO dual compatibility.",
                Price = 189.99m,
                StockQuantity = 22,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Patriot Viper Venom 32GB (2x16GB) DDR5-7200",
                Description = "Extreme frequency 7200MHz memory for enthusiast benchmarking, built-in thermal sensor, matte black aluminum heatshield with silver accent.",
                Price = 159.99m,
                StockQuantity = 16,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ADATA XPG Lancer Blade RGB 32GB (2x16GB) DDR5-6000",
                Description = "Slim geometric heatsink, customizable RGB lighting, high-grade power management IC, On-die ECC for improved data integrity.",
                Price = 104.99m,
                StockQuantity = 36,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Vengeance LPX 32GB (2x16GB) DDR4-3600",
                Description = "High-performance DDR4 memory for AM4 and LGA1200 gaming systems, pure aluminum heatspreader, low-profile form factor.",
                Price = 69.99m,
                StockQuantity = 52,
                Category = "PC Components",
                Subcategory = "RAM",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: PC Components -> Subcategory: Power Supplies (10 items)
            // ==========================================
            new Product
            {
                Name = "Corsair RM1000x Shift Fully Modular PSU",
                Description = "1000W 80 PLUS Gold certified, innovative side-mounted modular cable interface for effortless case building, ATX 3.0 & PCIe 5.0 compliant.",
                Price = 209.99m,
                StockQuantity = 25,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Seasonic Vertex GX-1200 1200W ATX 3.0",
                Description = "1200W 80 PLUS Gold efficiency, native 12V-2x6 / 12VHPWR PCIe Gen 5 cable, fluid dynamic bearing fan with digital hybrid silent mode.",
                Price = 249.99m,
                StockQuantity = 19,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "be quiet! Dark Power Pro 13 1300W Titanium",
                Description = "1300W 80 PLUS Titanium efficiency (up to 94.4%), fully digital control over power factor and LLC, frameless Silent Wings fan.",
                Price = 419.90m,
                StockQuantity = 8,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "ASUS ROG Thor 1000W Platinum II",
                Description = "1000W 80 PLUS Platinum certified, integrated OLED power display panel, custom ROG heatsinks, 135mm axial-tech fan with 0dB mode.",
                Price = 329.99m,
                StockQuantity = 14,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair RM850e ATX 3.0 Power Supply",
                Description = "850W fully modular ATX 3.0 power supply, 80 PLUS Gold certified, 120mm rifle bearing fan with zero RPM mode, compact 140mm housing.",
                Price = 119.99m,
                StockQuantity = 40,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "EVGA SuperNOVA 850 GT 850W Gold",
                Description = "850W 80 PLUS Gold efficiency, fully modular flat black ribbon cables, auto ECO mode for silent operation at low to medium loads.",
                Price = 129.99m,
                StockQuantity = 32,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "MSI MAG A850GL PCIE5 Power Supply",
                Description = "850W 80 PLUS Gold, native PCIe 5.0 16-pin connector with dual-color safety indicator, fluid dynamic bearing fan, compact 140mm size.",
                Price = 114.99m,
                StockQuantity = 36,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Thermaltake Toughpower GF3 1000W Gold",
                Description = "1000W ATX 3.0 PCIe 5.0 ready, 100% Japanese 105°C capacitors, 135mm hydraulic bearing fan with Smart Zero Fan switch.",
                Price = 159.99m,
                StockQuantity = 24,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Cooler Master V850 SFX Gold",
                Description = "850W Mini-ITX small form factor power supply, 80 PLUS Gold, full modular flat cables, SFX-to-ATX adapter bracket included.",
                Price = 144.99m,
                StockQuantity = 20,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair SF750 Platinum SFX Power Supply",
                Description = "750W 80 PLUS Platinum efficiency, individually sleeved flexible paracord cables, zero RPM fan mode, the gold standard for small form factor PCs.",
                Price = 179.99m,
                StockQuantity = 28,
                Category = "PC Components",
                Subcategory = "Power Supplies",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Accessories -> Subcategory: Cables (10 items)
            // ==========================================
            new Product
            {
                Name = "CableMod PRO ModMesh 12VHPWR Cable Kit",
                Description = "Custom high-density sleeving kit for RTX 40-series cards, 16-pin to 3x 8-pin PCIe, pre-installed closed cable combs, carbon finish.",
                Price = 99.90m,
                StockQuantity = 30,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1587033411391-5d9e51cce126?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Anker 765 140W USB-C to USB-C Braided Cable (6ft)",
                Description = "USB Power Delivery 3.1 supporting up to 140W ultra-fast charging, double-braided nylon exterior tested for 35,000 bends.",
                Price = 29.99m,
                StockQuantity = 75,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Belkin Ultra HD High Speed HDMI 2.1 Cable (6.6ft)",
                Description = "Official HDMI 2.1 certification, 48Gbps bandwidth supporting 8K@60Hz and 4K@120Hz gaming, Dolby Vision HDR compatible.",
                Price = 34.99m,
                StockQuantity = 60,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Club 3D DisplayPort 2.1 VESA Certified Cable (2m)",
                Description = "UHBR13.5 certified supporting 54Gbps bandwidth, 16K@60Hz DSC, multi-stream transport (MST), gold-plated secure latching connector.",
                Price = 39.99m,
                StockQuantity = 45,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1591290619762-c588e1b9d0e6?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "UGREEN Cat 8 Shielded Flat Ethernet Cable (15ft)",
                Description = "40Gbps transmission speed, 2000MHz frequency bandwidth, S/FTP shielding protects against EMI/RFI interference, ultra-thin flat profile.",
                Price = 18.99m,
                StockQuantity = 80,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Premium Individually Sleeved PSU Pro Kit",
                Description = "Type 4 Gen 4 paracord sleeved cables, includes 24-pin ATX, dual EPS12V, two PCIe cables, and interlocking modular cable combs.",
                Price = 109.99m,
                StockQuantity = 25,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Anker 643 Flow Silicone USB-C Cable (3ft)",
                Description = "Silicone finish that remains smooth and tangle-free even when shoved in bags or wrapped around power banks, 100W PD rated.",
                Price = 17.99m,
                StockQuantity = 65,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Baseus 100W 2-in-1 USB-C to Dual USB-C Splitter",
                Description = "Durable zinc alloy and braided nylon cable capable of charging two devices simultaneously with intelligent power allocation.",
                Price = 24.99m,
                StockQuantity = 50,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "StarTech.com 2m Thunderbolt 4 Active Cable",
                Description = "Full 40Gbps data throughput, 100W Power Delivery, dual 4K or single 8K video output, verified Intel Thunderbolt 4 certification.",
                Price = 59.99m,
                StockQuantity = 30,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Cable Matters Braided USB 3.2 Gen 2x2 Type-C (6.6ft)",
                Description = "20Gbps SuperSpeed+ data transfer, 100W Power Delivery, 4K video support, reinforced strain relief gold-plated connectors.",
                Price = 19.99m,
                StockQuantity = 58,
                Category = "Accessories",
                Subcategory = "Cables",
                ImageUrl = "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Accessories -> Subcategory: Gaming Tables (10 items)
            // ==========================================
            new Product
            {
                Name = "Secretlab MAGNUS Pro XL Sit-to-Stand Metal Desk",
                Description = "70\" ultra-wide heavy-duty steel chassis, integrated power supply column, full-desk magnetic leatherette mat, concealed cable management tray.",
                Price = 949.00m,
                StockQuantity = 10,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Secretlab MAGNUS Metal Gaming Desk 59\"",
                Description = "Modular magnetic accessory ecosystem, built-in hinged cable management tray, ultra-slim 20mm silhouette, supports up to 100kg.",
                Price = 549.00m,
                StockQuantity = 15,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1598550476439-6847785fceb6?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Eureka Ergonomic GTG-I43 RGB Glass Desk",
                Description = "Tempered glass gaming desktop with music-reactive spectrum RGB lighting, controllable via smart app, powder-coated carbon steel legs.",
                Price = 429.99m,
                StockQuantity = 14,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1505843490701-5be5d4b8f6b7?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Arozzi Arena Curved Gaming Desk (63\")",
                Description = "160cm wide curved desktop, custom full-surface water-resistant 14 sq. ft. microfiber mousepad mat, 3 cable cutouts with underneath mesh net.",
                Price = 399.99m,
                StockQuantity = 18,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "FlexiSpot E7 Pro Dual-Motor Standing Desk",
                Description = "Three-stage dual-motor lifting system supporting up to 355 lbs, natural solid bamboo desktop, programmable memory keypad with USB charging.",
                Price = 599.99m,
                StockQuantity = 12,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Cougar Mars 120 Ergonomic Gaming Desk",
                Description = "High-strength steel frame, dual-sided 5V ARGB lighting strips compatible with motherboard sync, integrated USB 3.0 and audio I/O ports.",
                Price = 299.99m,
                StockQuantity = 16,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Thermaltake ToughDesk 500L RGB Corner Desk",
                Description = "L-shaped electric motorized height-adjustable workstation, full surface RGB mouse pad with 16.8 million colors, TT RGB PLUS software sync.",
                Price = 1499.99m,
                StockQuantity = 5,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Eureka Ergonomic L60 L-Shaped Gaming Desk",
                Description = "60-inch corner desk with carbon fiber texture surface, built-in power strip holder, headphone hook, cup holder, reinforced F1 balance bar.",
                Price = 249.99m,
                StockQuantity = 22,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair Platform:6 Modular Height-Adjustable Desk",
                Description = "Modular rail system for monitor arms and audio gear, dual electric motors, in-desk storage cubby with USB-A and USB-C ports, dark walnut top.",
                Price = 1399.99m,
                StockQuantity = 7,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "DESIGNA 60\" Curved Ergonomic Gaming Table",
                Description = "Curved ergonomic desktop contour, heavy-duty T-shaped legs, integrated cable grommets, full-desk mouse pad, gamepad storage rack.",
                Price = 219.99m,
                StockQuantity = 25,
                Category = "Accessories",
                Subcategory = "Gaming Tables",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Accessories -> Subcategory: Lights (10 items)
            // ==========================================
            new Product
            {
                Name = "Philips Hue Play Gradient PC Lightstrip (32\"-34\")",
                Description = "Dynamic multi-color gradient lighting that mirrors screen entertainment with zero delay, mounts seamlessly behind single or multi-monitors.",
                Price = 179.99m,
                StockQuantity = 28,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1558008258-3256797b43f3?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "BenQ ScreenBar Halo Wireless Monitor Light Bar",
                Description = "Patented asymmetrical optical design eliminates screen glare, rear ambient backlight, wireless rotary controller with auto-dimming sensor.",
                Price = 179.00m,
                StockQuantity = 32,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Govee RGBIC Gaming Light Bars with Dial",
                Description = "Curved backlighting design, dual light bars with smart desktop control dial, 40+ scene modes, Razer Chroma and music synchronization.",
                Price = 89.99m,
                StockQuantity = 45,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Nanoleaf Lines 60 Degrees Smarter Kit (9 Lines)",
                Description = "Modular backlit LED light bars that click together into custom geometric designs, 16M+ colors, dynamic lighting scenes, Apple HomeKit.",
                Price = 199.99m,
                StockQuantity = 20,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair iCUE LT100 Smart Lighting Towers Starter Kit",
                Description = "Two 422mm aluminum towers with 46 customizable LEDs each, reversible orientation for direct or indirect ambient desk illumination.",
                Price = 149.99m,
                StockQuantity = 24,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Elgato Key Light Air Studio Panel",
                Description = "Professional 1400-lumen desk studio light, edge-lit LED architecture with multi-layer diffusion, Wi-Fi enabled control via Mac/PC/iOS.",
                Price = 129.99m,
                StockQuantity = 36,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Govee Glide Hexa Pro 3D LED Light Panels (10-Pack)",
                Description = "3D geometric illusion wall panels with RGBIC segment lighting, transparent shell creates dimensional depth across game setups.",
                Price = 199.99m,
                StockQuantity = 18,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Philips Hue Play White & Color Smart Light Bar (2-Pack)",
                Description = "Versatile accent lights that can be laid flat, stood upright, or mounted directly behind your gaming monitor, 16M colors.",
                Price = 129.99m,
                StockQuantity = 40,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Razer Chroma Light Strip Set",
                Description = "Wireless ARGB control box, 120 individually addressable LEDs across 3 light strips, brackets and double-sided mounting tape included.",
                Price = 129.99m,
                StockQuantity = 22,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Baseus Magnetic Stepless Dimming Monitor Light Bar",
                Description = "USB-powered touch control screen hanging light, 3 color temperatures (3000K-6500K), magnetic mount with counterweight balance.",
                Price = 49.99m,
                StockQuantity = 60,
                Category = "Accessories",
                Subcategory = "Lights",
                ImageUrl = "https://images.unsplash.com/photo-1591290619762-c588e1b9d0e6?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },

            // ==========================================
            // CATEGORY: Accessories -> Subcategory: Fans (10 items)
            // ==========================================
            new Product
            {
                Name = "Noctua NF-A12x25 PWM chromax.black.swap",
                Description = "Industry benchmark 120mm cooling fan, Sterrox liquid-crystal polymer impeller, 0.5mm tip clearance, ultra-quiet SSO2 bearing.",
                Price = 34.95m,
                StockQuantity = 65,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lian Li UNI FAN TL LCD 120mm Black (3-Pack)",
                Description = "Innovative modular daisy-chain fan featuring a 1.6-inch IPS LCD display (400x400) for system hardware temps and custom MP4/GIF animations.",
                Price = 149.99m,
                StockQuantity = 20,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Corsair iCUE LINK QX120 RGB (3-Pack with Hub)",
                Description = "Magnetic daisy chain connectors, 34 RGB LEDs across two distinct lighting loops, integrated temperature sensor in each fan frame.",
                Price = 159.99m,
                StockQuantity = 25,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Phanteks T30-120 Extreme Performance Fan (3-Pack)",
                Description = "30mm deep industrial-grade aerodynamic fan blade, Sunon vapo-bearing motor, glass fiber reinforced LCP material, 3 performance profiles.",
                Price = 84.99m,
                StockQuantity = 30,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Lian Li UNI FAN SL-INFINITY 120 Black (3-Pack)",
                Description = "Infinite mirror ARGB lighting effects on frame and center, slide-in interlocking cableless daisy-chain mechanism with L-Connect 3 control.",
                Price = 99.99m,
                StockQuantity = 40,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Arctic P12 Max High-Performance 120mm PWM",
                Description = "High static pressure optimization for radiators and restrictive meshes, wide RPM range (200-3300 RPM) with 0dB silent passive mode.",
                Price = 12.99m,
                StockQuantity = 90,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "be quiet! Silent Wings Pro 4 120mm PWM",
                Description = "Optimized fan blades for extreme air pressure, 3-speed physical speed switch on back, fluid-dynamic bearing, interchangeable corner mounts.",
                Price = 31.90m,
                StockQuantity = 38,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Noctua NF-A14 PWM chromax.black.swap (140mm)",
                Description = "Award-winning 140mm quiet fan with square AAO frame, ideal for case intake and 280mm liquid cooling radiators, swap anti-vibration pads.",
                Price = 27.95m,
                StockQuantity = 42,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Thermalright TL-C12C-S X3 ARGB Fans (3-Pack)",
                Description = "Outstanding budget 120mm ARGB case fans, S-FDB bearing with 1500 RPM, daisy-chain ARGB headers, vibration dampening silicone feet.",
                Price = 14.99m,
                StockQuantity = 70,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "NZXT F120 RGB Core Fans (3-Pack with RGB Controller)",
                Description = "8 individually addressable LEDs mounted on the fan hub, semi-translucent blades disperse vivid lighting, fluid dynamic bearing.",
                Price = 69.99m,
                StockQuantity = 35,
                Category = "Accessories",
                Subcategory = "Fans",
                ImageUrl = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&q=80",
                CreatedAt = DateTime.UtcNow
            }
        };

        // Query existing products to avoid duplicates and ensure each subcategory has >= 10 products
        var existingNames = new HashSet<string>(db.Products.Select(p => p.Name), StringComparer.OrdinalIgnoreCase);

        var toAdd = new List<Product>();
        foreach (var p in realProducts)
        {
            if (!existingNames.Contains(p.Name))
            {
                toAdd.Add(p);
            }
        }

        if (toAdd.Count > 0)
        {
            db.Products.AddRange(toAdd);
            db.SaveChanges();
        }

        // Also normalize any older products that may have had outdated categories/subcategories
        var allProducts = db.Products.ToList();
        bool anyUpdated = false;
        var validMap = new Dictionary<string, HashSet<string>>
        {
            ["Devices"] = new() { "Laptops", "Gaming Desktops", "Consoles" },
            ["Peripherals"] = new() { "Mice", "Keyboards", "Mouse Pads", "Controllers" },
            ["PC Components"] = new() { "GPUs", "CPUs", "Motherboards", "Storage", "RAM", "Power Supplies" },
            ["Accessories"] = new() { "Cables", "Gaming Tables", "Lights", "Fans" }
        };

        foreach (var p in allProducts)
        {
            if (!validMap.TryGetValue(p.Category ?? "", out var subSet) || string.IsNullOrWhiteSpace(p.Subcategory) || !subSet.Contains(p.Subcategory))
            {
                var lowerName = (p.Name + " " + p.Description).ToLowerInvariant();
                if (lowerName.Contains("mouse pad") || lowerName.Contains("desk pad") || lowerName.Contains("mat")) { p.Category = "Peripherals"; p.Subcategory = "Mouse Pads"; anyUpdated = true; }
                else if (lowerName.Contains("mouse") || lowerName.Contains("deathadder") || lowerName.Contains("viper")) { p.Category = "Peripherals"; p.Subcategory = "Mice"; anyUpdated = true; }
                else if (lowerName.Contains("keyboard") || lowerName.Contains("huntsman") || lowerName.Contains("blackwidow")) { p.Category = "Peripherals"; p.Subcategory = "Keyboards"; anyUpdated = true; }
                else if (lowerName.Contains("controller") || lowerName.Contains("gamepad") || lowerName.Contains("joystick")) { p.Category = "Peripherals"; p.Subcategory = "Controllers"; anyUpdated = true; }
                else if (lowerName.Contains("cable") || lowerName.Contains("dock") || lowerName.Contains("charger") || lowerName.Contains("gan")) { p.Category = "Accessories"; p.Subcategory = "Cables"; anyUpdated = true; }
                else if (lowerName.Contains("table") || lowerName.Contains("desk") || lowerName.Contains("chair")) { p.Category = "Accessories"; p.Subcategory = "Gaming Tables"; anyUpdated = true; }
                else if (lowerName.Contains("light") || lowerName.Contains("lamp") || lowerName.Contains("lighting") || lowerName.Contains("webcam") || lowerName.Contains("camera")) { p.Category = "Accessories"; p.Subcategory = "Lights"; anyUpdated = true; }
                else if (lowerName.Contains("fan") || lowerName.Contains("cooler") || lowerName.Contains("cooling")) { p.Category = "Accessories"; p.Subcategory = "Fans"; anyUpdated = true; }
                else if (lowerName.Contains("graphic") || lowerName.Contains("rtx") || lowerName.Contains("gpu") || p.Subcategory == "Graphics Cards") { p.Category = "PC Components"; p.Subcategory = "GPUs"; anyUpdated = true; }
                else if (lowerName.Contains("processor") || lowerName.Contains("ryzen") || lowerName.Contains("core i") || lowerName.Contains("cpu")) { p.Category = "PC Components"; p.Subcategory = "CPUs"; anyUpdated = true; }
                else if (lowerName.Contains("motherboard")) { p.Category = "PC Components"; p.Subcategory = "Motherboards"; anyUpdated = true; }
                else if (lowerName.Contains("ram") || lowerName.Contains("ddr") || lowerName.Contains("memory") || p.Subcategory == "Memory") { p.Category = "PC Components"; p.Subcategory = "RAM"; anyUpdated = true; }
                else if (lowerName.Contains("power supply") || lowerName.Contains("psu") || lowerName.Contains("ups") || p.Category == "Power") { p.Category = "PC Components"; p.Subcategory = "Power Supplies"; anyUpdated = true; }
                else if (lowerName.Contains("ssd") || lowerName.Contains("storage") || lowerName.Contains("nvme")) { p.Category = "PC Components"; p.Subcategory = "Storage"; anyUpdated = true; }
                else if (lowerName.Contains("laptop") || lowerName.Contains("macbook") || lowerName.Contains("stand")) { p.Category = "Devices"; p.Subcategory = "Laptops"; anyUpdated = true; }
                else if (lowerName.Contains("desktop") || lowerName.Contains("battlestation")) { p.Category = "Devices"; p.Subcategory = "Gaming Desktops"; anyUpdated = true; }
                else if (lowerName.Contains("console") || lowerName.Contains("playstation") || lowerName.Contains("xbox") || lowerName.Contains("switch")) { p.Category = "Devices"; p.Subcategory = "Consoles"; anyUpdated = true; }
                else if (lowerName.Contains("speaker") || lowerName.Contains("microphone") || lowerName.Contains("audio")) { p.Category = "Peripherals"; p.Subcategory = "Controllers"; anyUpdated = true; }
                else if (lowerName.Contains("router") || lowerName.Contains("switch") || lowerName.Contains("network")) { p.Category = "Devices"; p.Subcategory = "Gaming Desktops"; anyUpdated = true; }
                else { p.Category = "Peripherals"; p.Subcategory = "Mice"; anyUpdated = true; }
            }
        }

        if (anyUpdated)
        {
            db.SaveChanges();
        }
    }
}
