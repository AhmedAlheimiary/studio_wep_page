# 🎵 Al-Ambrator Studio — محمد الورافي (الإمبراطور)

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Firestore_+_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

**الموقع الرسمي لاستوديو الإمبراطور — محمد الورافي**

*Professional website for Al-Ambrator Recording Studio — specializing in Shilat (traditional vocal performances) in Ibb, Yemen*

</div>

---

## 📋 Overview

A fully-featured, responsive website for **محمد الورافي (الإمبراطور)** — a Yemeni recording studio and event planner based in **Ibb, Yemen**, specializing in traditional **Shilat** (شيلات) performances. The site includes a dynamic media gallery, booking system, and a Firebase-powered admin panel.

---

## ✨ Features

### 🎨 Frontend
- 🎬 **Hero Section** — Animated waveform bars, floating particles, parallax background
- 👤 **About Section** — Artist bio with animated counters (150+ productions, 50+ clients, 10+ years)
- 🎵 **Shilat Gallery** — Dynamic gallery loaded from Firestore with YouTube video embedding & audio player
- 🎤 **Services** — 12 professional services displayed
- 📞 **Contact & Booking** — Booking form via WhatsApp, Google Maps embed, phone numbers
- 🌐 **Social Media** — 8 social platform links
- 📱 **Responsive Design** — Mobile-friendly with hamburger menu, RTL Arabic layout
- 🔍 **SEO Optimized** — Meta tags, Open Graph, Twitter Cards, Google Site Verification

### 🎤 Services Offered
| # | Service |
|---|---------|
| 1 | 💒 تسجيل شيلات الأعراس (Wedding Recordings) |
| 2 | 🎂 شيلات أعياد الميلاد (Birthday Shilat) |
| 3 | 🎶 شيلات المدح (Praise Shilat) |
| 4 | 📜 شيلات الرثاء (Eulogy Shilat) |
| 5 | 🎧 DJ خدمات (DJ Services) |
| 6 | 🎼 التلحين والتوزيع (Composition) |
| 7 | 📤 التوزيع الرقمي (Digital Distribution) |
| 8 | 🎬 إنتاج الفيديو (Video Production) |
| 9 | 🎚️ المكساج والماستر (Mixing & Mastering) |
| 10 | ✍️ كتابة الكلمات (Lyrics Writing) |
| 11 | 🎓 حفلات التخرج (Graduation Events) |
| 12 | 🔊 الهندسة الصوتية (Sound Engineering) |

### 🔧 Admin Panel
- 🔒 **Firebase Authentication** — Secure login (3 clicks on logo to access)
- ➕ **Add Shilat** — Upload new content with YouTube video URLs
- ✏️ **Edit Shilat** — Update existing entries
- 🗑️ **Delete Shilat** — Remove content from gallery
- 🔄 **Real-time Updates** — All changes reflect instantly via Firestore

### 🎵 Media Features
- 🎧 Built-in audio player
- 📺 YouTube video embedding
- 📤 Social sharing (8 platforms)
- 🔗 Floating share button (WhatsApp, Instagram, Facebook, Twitter)

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Page structure & semantic markup |
| **CSS3** | Styling, animations, responsive design |
| **JavaScript** | Interactivity, audio player, admin panel |
| **Firebase Auth** | Admin authentication |
| **Firebase Firestore** | Dynamic content storage |
| **Firebase Storage** | Media file hosting |

---

## 📁 Project Structure

```
studio_wep_page/
├── index.html              # Complete website (694 lines)
├── styles.css              # Comprehensive styling (41KB)
├── script.js               # Audio player, admin panel, gallery (984 lines)
├── firebase-config.js      # Firebase configuration
└── images/
    ├── logo.png            # Studio logo
    ├── background.jpg      # Hero background
    └── ...                 # Other assets
```

---

## ⚙️ How to Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AhmedAlheimiary/studio_wep_page.git
   ```

2. **Open** `index.html` in your browser

3. **For Firebase features:**
   - Create a Firebase project
   - Update `firebase-config.js` with your credentials
   - Enable Firestore and Authentication

---

## 👨‍💻 Author

**Ahmed Alheimiary**

---

## 📄 License

This project is for educational and demonstration purposes.
