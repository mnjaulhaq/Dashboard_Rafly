-- Skema database NantiKita (MySQL 5.7+ / MariaDB 10.3+)
-- Jalankan lewat: npm run db:init   (atau impor manual lewat phpMyAdmin)

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1 client = 1 undangan (user_id UNIQUE). Kalau nanti 1 client boleh punya
-- banyak undangan, cukup hapus UNIQUE pada uq_inv_user.
CREATE TABLE IF NOT EXISTS invitations (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  slug        VARCHAR(60)  NOT NULL,
  pn          VARCHAR(60)  NOT NULL COMMENT 'nama panggilan pria',
  pw          VARCHAR(60)  NOT NULL COMMENT 'nama panggilan wanita',
  pria        VARCHAR(120) NOT NULL,
  wanita      VARCHAR(120) NOT NULL,
  tanggal     DATE         NOT NULL,
  akad        TIME         NOT NULL DEFAULT '09:00:00',
  resepsi     TIME         NOT NULL DEFAULT '11:00:00',
  selesai     TIME         NOT NULL DEFAULT '14:00:00',
  lokasi      VARCHAR(160) NOT NULL DEFAULT '',
  alamat      VARCHAR(255) NOT NULL DEFAULT '',
  peta        VARCHAR(255) NOT NULL DEFAULT '',
  kapasitas   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  email       VARCHAR(190) NOT NULL DEFAULT '',
  wa          VARCHAR(30)  NOT NULL DEFAULT '',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inv_slug (slug),
  UNIQUE KEY uq_inv_user (user_id),
  CONSTRAINT fk_inv_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS guests (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id INT UNSIGNED NOT NULL,
  nama          VARCHAR(150) NOT NULL,
  kat           VARCHAR(40)  NOT NULL DEFAULT 'Teman',
  pax           TINYINT UNSIGNED NOT NULL DEFAULT 1,
  status        ENUM('belum','hadir','tidak') NOT NULL DEFAULT 'belum',
  sesi          VARCHAR(40)  NOT NULL DEFAULT '',
  buka          TINYINT(1)   NOT NULL DEFAULT 0 COMMENT 'sudah membuka undangan',
  responded_at  DATETIME NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- collation _ci => "Budi" dan "budi" dianggap nama yang sama
  UNIQUE KEY uq_guest_nama (invitation_id, nama),
  CONSTRAINT fk_guest_inv FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dashboard menampilkan 1 ucapan per tamu, maka guest_id dibuat UNIQUE.
CREATE TABLE IF NOT EXISTS wishes (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  guest_id   INT UNSIGNED NOT NULL,
  teks       TEXT NOT NULL,
  visible    TINYINT(1) NOT NULL DEFAULT 1,
  pinned     TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_wish_guest (guest_id),
  CONSTRAINT fk_wish_guest FOREIGN KEY (guest_id) REFERENCES guests (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
