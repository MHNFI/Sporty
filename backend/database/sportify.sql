-- ============================================
--  DATABASE SPORTIFY
--  Jalankan lewat: npm run db:setup  (otomatis + seed akun)
--  atau import manual file ini di phpMyAdmin / HeidiSQL (Laragon)
-- ============================================
CREATE DATABASE IF NOT EXISTS db_sportify
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_sportify;

-- Akun login (password disimpan sebagai hash bcrypt)
CREATE TABLE IF NOT EXISTS tb_user (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username   VARCHAR(50)  NOT NULL,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('admin','user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_username (username)
) ENGINE=InnoDB;

-- Katalog sepatu
CREATE TABLE IF NOT EXISTS tb_sepatu (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama       VARCHAR(150) NOT NULL,
  harga      INT UNSIGNED NOT NULL,
  stok       INT UNSIGNED NOT NULL DEFAULT 0,
  gambar     VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Diskon per produk (1 produk maksimal 1 diskon aktif)
CREATE TABLE IF NOT EXISTS tb_diskon (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  produk_id     INT UNSIGNED NOT NULL,
  persen_diskon TINYINT UNSIGNED NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_diskon_produk (produk_id),
  CONSTRAINT fk_diskon_produk FOREIGN KEY (produk_id)
    REFERENCES tb_sepatu (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_persen CHECK (persen_diskon BETWEEN 1 AND 99)
) ENGINE=InnoDB;

-- Data contoh produk (akun dibuat oleh setup.js agar password ter-hash)
INSERT INTO tb_sepatu (nama, harga, stok, gambar)
SELECT * FROM (
  SELECT 'Haze Vision 1.0'  AS nama, 549000 AS harga, 25 AS stok, 'sepatu-1.jpg' AS gambar UNION ALL
  SELECT 'Enerpro Zenith', 699000, 15, 'sepatu-2.jpg'
) AS t WHERE NOT EXISTS (SELECT 1 FROM tb_sepatu);
