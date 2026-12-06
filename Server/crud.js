const express = require('express');
const router = express.Router();
const db = require('./connection');

// 0. HEALTH CHECK: Lightweight FreeDB MySQL check for Render & frontend badge
router.get('/api/health', (req, res) => {
  db.query('SELECT 1 AS ok', (err) => {
    if (err) {
      return res.status(500).json({ connected: false, error: err.message });
    }
    res.json({ connected: true, database: 'FreeDB MySQL' });
  });
});

// Initial curated Bangladesh destinations across all 8 administrative divisions (24 spots)
const INITIAL_BD_DESTINATIONS = [
  {
    title: "Cox's Bazar Sea Beach",
    district: "Cox's Bazar, Chattogram",
    category: "beach",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cox%27s_Bazar_Beach.JPG?width=900",
    rating: 4.9,
    subtitle: "Long coastlines & golden sunsets",
    description: "The world's longest natural sandy sea beach stretching 120 km along the Bay of Bengal, framed by Marine Drive, Inani coral stones, and Himchari waterfalls."
  },
  {
    title: "Sundarbans Mangrove Reserve",
    district: "Khulna / Bagerhat",
    category: "forest",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Boat,_trees_and_water_in_Sundarbans.jpg?width=900",
    rating: 4.8,
    subtitle: "Mangrove waterways & wild encounters",
    description: "UNESCO World Heritage mangrove forest home to the Royal Bengal Tiger, spotted deer, estuarine crocodiles, and tranquil tidal creeks."
  },
  {
    title: "Sajek Valley",
    district: "Rangamati, Chattogram",
    category: "hill",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sajek_Valley_2.jpg?width=900",
    rating: 4.8,
    subtitle: "Cloud-kissed hills & mountain stays",
    description: "High-altitude ridge valley 1,800 feet above sea level surrounded by Lusai peaks, drifting morning clouds, and Konglak Hill."
  },
  {
    title: "Srimangal Tea Estates",
    district: "Moulvibazar, Sylhet",
    category: "tea",
    season: "year-round",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Srimangal_Tea_garden.jpg?width=900",
    rating: 4.9,
    subtitle: "Tea trails & quiet forest walks",
    description: "Rolling emerald tea estates, Lawachara tropical rainforest, Madhabpur Lake, and famous seven-layer spiced tea."
  },
  {
    title: "Sixty Dome Mosque",
    district: "Bagerhat, Khulna",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Shat_Gambuj_Mosque.jpg?width=900",
    rating: 4.8,
    subtitle: "15th-century terracotta mosque city",
    description: "Built by Khan Jahan Ali in the 1450s, this UNESCO World Heritage monument features 60 stone pillars and 77 domes."
  },
  {
    title: "Saint Martin's Island",
    district: "Cox's Bazar, Chattogram",
    category: "beach",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Saint_Martin%27s_Island.JPG?width=900",
    rating: 4.9,
    subtitle: "Turquoise reefs & coconut groves",
    description: "Bangladesh's only coral island in the northeastern Bay of Bengal, famous for Chhera Dwip tidal pools, stargazing, and slow island rhythms."
  },
  {
    title: "Paharpur Buddhist Vihara",
    district: "Naogaon, Rajshahi",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_view_of_Somapura_Mahavihara.jpg?width=900",
    rating: 4.8,
    subtitle: "8th-century Pala dynasty monastery",
    description: "Somapura Mahavihara is one of the largest ancient Buddhist monasteries south of the Himalayas, adorned with intricate terracotta plaques."
  },
  {
    title: "Kuakata Sea Beach",
    district: "Patuakhali, Barishal",
    category: "beach",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful_Kuakata_Beach.jpg?width=900",
    rating: 4.7,
    subtitle: "Panoramic sunrise & sunset over the sea",
    description: "Known as Sagar Kanya (Daughter of the Sea), Kuakata offers unobstructed views of both sunrise and sunset from the same sandy shore."
  },
  {
    title: "Tanguar Haor & Niladri Lake",
    district: "Sunamganj, Sylhet",
    category: "tea",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tanguar_Haor.jpg?width=900",
    rating: 4.9,
    subtitle: "Freshwater wetlands & Meghalaya foothills",
    description: "A Ramsar wetland sanctuary featuring Hijol-Koroch swamp forests, migratory birds, and the turquoise limestone lagoon of Niladri Lake."
  },
  {
    title: "Lalbagh Fort & Old Dhaka",
    district: "Dhaka",
    category: "historical",
    season: "year-round",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lalbagh_Fort,_Dhaka,_Bangladesh.jpg?width=900",
    rating: 4.8,
    subtitle: "17th-century Mughal citadel & gardens",
    description: "Historic Mughal fort complex along the Buriganga River featuring Pari Bibi's Tomb, Diwan-i-Aam, and timeless Old Dhaka heritage."
  },
  {
    title: "Birishiri Ceramic Hills",
    district: "Netrokona, Mymensingh",
    category: "hill",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Birishiri,_Netrokona.jpg?width=900",
    rating: 4.7,
    subtitle: "White kaolin clay hills & emerald lakes",
    description: "Striking white-and-pink ceramic clay hillocks, turquoise quarry lagoons, and Garo cultural villages along the Someshwari River."
  },
  {
    title: "Tajhat Palace",
    district: "Rangpur",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tajhat_Palace,_Rangpur.jpg?width=900",
    rating: 4.7,
    subtitle: "Early 20th-century heritage palace & museum",
    description: "Grand Indo-Saracenic palace in Rangpur featuring a sweeping marble staircase, landscaped gardens, and Varendra archaeological artifacts."
  },
  {
    title: "Kantajew Temple",
    district: "Dinajpur, Rangpur",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Kantajew_Temple_Dinajpur.jpg?width=900",
    rating: 4.8,
    subtitle: "18th-century terracotta Navaratna temple",
    description: "Masterpiece of late-medieval Bengali terracotta art adorned with thousands of intricate narrative plaques depicting epic scenes."
  },
  {
    title: "Ratargul Swamp Forest",
    district: "Sylhet",
    category: "forest",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Ratargul_Swamp_Forest,_Sylhet.jpg?width=900",
    rating: 4.8,
    subtitle: "Freshwater submerged forest waterways",
    description: "One of the few freshwater swamp forests in the world where silent wooden country boats glide beneath submerged Koroch and Hijol canopies."
  },
  {
    title: "Boga Lake & Keokradong",
    district: "Bandarban, Chattogram",
    category: "hill",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Boga_Lake,_Bandarban.jpg?width=900",
    rating: 4.9,
    subtitle: "High-altitude crater lake & ridge trails",
    description: "Serene natural mountain lake nestled 1,246 feet above sea level in Ruma, serving as the basecamp for Keokradong peak treks."
  },
  {
    title: "Mahasthangarh Citadel",
    district: "Bogura, Rajshahi",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Mahasthangarh_Bogra.jpg?width=900",
    rating: 4.7,
    subtitle: "3rd-century BCE ancient Pundranagara",
    description: "The earliest urban archaeological site in Bangladesh along the Karatoya River, revealing fortified ramparts and museum relics."
  },
  {
    title: "Jaflong & Bichanakandi",
    district: "Sylhet",
    category: "hill",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Jaflong_Sylhet_Bangladesh_(5).JPG?width=900",
    rating: 4.8,
    subtitle: "Crystal river stones & Meghalaya waterfalls",
    description: "Scenic foothills along the Piyain River where clear mountain streams cascade over smooth river boulders beneath misty hills."
  },
  {
    title: "Nafakhum & Remakri Falls",
    district: "Bandarban, Chattogram",
    category: "hill",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Nafakhum_waterfall,_Bandarban.jpg?width=900",
    rating: 4.9,
    subtitle: "Thanchi river rapids & cascading falls",
    description: "One of Bangladesh's largest waterfalls by volume, reached via scenic engine-boat rides up the Sangu River and jungle trails."
  },
  {
    title: "Panam City & Sonargaon",
    district: "Narayanganj, Dhaka",
    category: "historical",
    season: "year-round",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Panam_City,_Sonargaon.jpg?width=900",
    rating: 4.8,
    subtitle: "Historic merchant street & Folk Art Museum",
    description: "Preserved 19th-century architectural street of Bengal's ancient capital paired with the Sardar Bari Folk Arts and Crafts Museum."
  },
  {
    title: "Nijhum Dwip National Park",
    district: "Noakhali, Chattogram",
    category: "beach",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Nijhum_Dwip_Deer.jpg?width=900",
    rating: 4.7,
    subtitle: "Estuary island & spotted deer sanctuary",
    description: "Tranquil mangrove-fringed island at the mouth of the Meghna estuary home to thousands of spotted deer and migratory shorebirds."
  },
  {
    title: "Puthia Temple Complex",
    district: "Rajshahi",
    category: "historical",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Puthia_Temple_Complex_Rajshahi.jpg?width=900",
    rating: 4.8,
    subtitle: "Lakeside terracotta temples & Rajbari",
    description: "A picturesque cluster of 16th-to-19th-century terracotta temples including Pancharatna Govinda Temple surrounding Rajshahi lakes."
  },
  {
    title: "Swarupkathi Floating Guava Market",
    district: "Jhalokati / Pirojpur, Barishal",
    category: "forest",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Floating_Guava_Market,_Barishal.jpg?width=900",
    rating: 4.8,
    subtitle: "Centuries-old backwater canal boat market",
    description: "Hundreds of wooden dinghy boats gather in the lush backwater canals of Bhimruli and Atghar Kuriana to trade fresh orchard guavas."
  },
  {
    title: "Tetulia Tea Estates & Kanchenjunga View",
    district: "Panchagarh, Rangpur",
    category: "tea",
    season: "winter",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tetulia_Tea_Garden_Panchagarh.jpg?width=900",
    rating: 4.8,
    subtitle: "Northern plains tea gardens & Himalayan views",
    description: "Plain-land organic tea gardens along the Mahananda River at Bangladesh's northernmost tip with clear autumn views of Kanchenjunga."
  },
  {
    title: "Nikli Haor Freshwater Wetlands",
    district: "Kishoreganj, Dhaka",
    category: "forest",
    season: "monsoon",
    image_url: "https://commons.wikimedia.org/wiki/Special:FilePath/Nikli_Haor,_Kishoreganj.jpg?width=900",
    rating: 4.7,
    subtitle: "Expansive monsoon horizon & submerged villages",
    description: "Vast freshwater wetland basin where flooded swamp trees, fishing boats, and tranquil island villages create a sea-like horizon."
  }
];

function ensureDestinationsSeeded(callback) {
  const createSql = `
    CREATE TABLE IF NOT EXISTS destinations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      district VARCHAR(255),
      category VARCHAR(100),
      season VARCHAR(100) DEFAULT 'winter',
      image_url TEXT,
      rating DECIMAL(3,1) DEFAULT 4.8,
      subtitle VARCHAR(255),
      description TEXT,
      is_active TINYINT(1) DEFAULT 1
    )
  `;

  db.query(createSql, (createErr) => {
    if (createErr) {
      console.error('Failed ensuring destinations table:', createErr.message);
      return callback();
    }

    db.query('SELECT COUNT(*) AS total FROM destinations WHERE is_active = 1', (err, rows) => {
      if (err || !rows || rows[0].total >= INITIAL_BD_DESTINATIONS.length) return callback();

      db.query('DELETE FROM destinations', () => {
        const values = INITIAL_BD_DESTINATIONS.map(d => [
          d.title, d.district, d.category, d.season, d.image_url, d.rating, d.subtitle, d.description, 1
        ]);
        const insertSql = `
          INSERT INTO destinations (title, district, category, season, image_url, rating, subtitle, description, is_active)
          VALUES ?
        `;
        db.query(insertSql, [values], () => callback());
      });
    });
  });
}

// 1. READ: Fetch all active destinations
router.get('/api/destinations', (req, res) => {
  ensureDestinationsSeeded(() => {
    const query = 'SELECT * FROM destinations WHERE is_active = 1 ORDER BY id ASC';
    db.query(query, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    });
  });
});

// 2. CREATE: Add a new destination (Admin Desk)
router.post('/api/destinations', (req, res) => {
  const { title, district, category, image_url, description } = req.body;
  const query = `
    INSERT INTO destinations (title, district, category, image_url, description, subtitle, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `;
  db.query(
    query,
    [title, district, category, image_url, description, `${district} • Curated Spot`],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: result.insertId, message: 'Destination created' });
    }
  );
});

// 3. UPDATE: Edit destination details (Admin Desk)
router.put('/api/destinations/:id', (req, res) => {
  const { title, district, category, rating, description } = req.body;
  const query = `
    UPDATE destinations
    SET title = ?, district = ?, category = ?, rating = ?, description = ?
    WHERE id = ?
  `;
  db.query(query, [title, district, category, rating, description, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Destination updated' });
  });
});

// 4. DELETE (Soft Delete): Archive destination
router.delete('/api/destinations/:id', (req, res) => {
  const query = 'UPDATE destinations SET is_active = 0 WHERE id = ?';
  db.query(query, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Destination removed' });
  });
});

// 5. READ & CREATE: Community Field Notes & Trail Conditions
router.get('/api/field-notes', (req, res) => {
  const createNotesSql = `
    CREATE TABLE IF NOT EXISTS field_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      author_name VARCHAR(255),
      author_role VARCHAR(50),
      region VARCHAR(255),
      content TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createNotesSql, () => {
    db.query('SELECT * FROM field_notes ORDER BY created_at DESC LIMIT 20', (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    });
  });
});

router.post('/api/field-notes', (req, res) => {
  const { author_name, author_role, region, content } = req.body;
  const query = 'INSERT INTO field_notes (author_name, author_role, region, content) VALUES (?, ?, ?, ?)';
  db.query(query, [author_name, author_role, region, content], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, message: 'Field note saved' });
  });
});

// 6. AUTH REGISTER: Save new user account into FreeDB MySQL `users` table
router.post('/api/register', (req, res) => {
  const { full_name, email, password, phone, role } = req.body;
  const safeRole = role === 'guide' ? 'guide' : 'tourist';

  const createUsersSql = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      role VARCHAR(50) DEFAULT 'tourist',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.query(createUsersSql, () => {
    const query = 'INSERT INTO users (full_name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [full_name, email, password, phone, safeRole], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ error: 'An account with this email already exists.' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: result.insertId, full_name, email, phone, role: safeRole });
    });
  });
});

// 7. AUTH LOGIN: Verify credentials against FreeDB MySQL `users` table
router.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const query = 'SELECT id, full_name, email, phone, role FROM users WHERE email = ? AND password = ? LIMIT 1';
  db.query(query, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results || results.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    res.json(results[0]);
  });
});

module.exports = router;