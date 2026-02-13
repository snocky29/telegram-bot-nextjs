# Telegram AI + Group Help Bot

Ini starter project untuk membuat bot Telegram yang bisa:
- Menjawab pertanyaan dengan AI (`/ai ...`)
- Menjadi bot panduan grup (`/grouphelp` / `/help`)
- Menjawab saat di-mention dalam group/supergroup

## Kenapa `cd /workspace/telegram-bot-nextjs` gagal di Windows?

Path `/workspace/...` adalah path Linux di container, **bukan** path Windows lokal.
Di Windows, masuk ke folder project sesuai lokasi kamu menyimpan repo, contoh:

```powershell
cd C:\Users\USER\Documents\telegram-bot-nextjs
```

Kalau belum clone project-nya, lakukan dulu:

```powershell
cd C:\Users\USER\Documents
git clone <url-repo-kamu> telegram-bot-nextjs
cd telegram-bot-nextjs
```

## 1) Setup

```bash
npm install
```

Buat file `.env`:

```env
TELEGRAM_BOT_TOKEN=isi_token_dari_botfather
OPENAI_API_KEY=isi_api_key_openai
OPENAI_MODEL=gpt-4o-mini
```

## 2) Jalankan bot

```bash
npm start
```

## 3) Tambahkan bot ke group

1. Buka group Telegram kamu
2. Tambahkan bot sebagai anggota
3. (Opsional) Jadikan admin agar bisa fitur moderasi di masa depan
4. Coba command:
   - `/grouphelp`
   - `/ai Jelaskan aturan group yang baik`
   - Mention bot: `@usernamebot tolong buat pesan welcome`

## Catatan penting

- Untuk bot command di grup, nonaktifkan *privacy mode* di BotFather jika ingin bot membaca semua pesan.
- Jaga agar API key tetap rahasia.
- Kalau ingin deploy 24/7, bisa pakai Railway, Render, VPS, atau Docker.
