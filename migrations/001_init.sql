-- Migration: 001_init.sql
-- Creates the applications table for the Vitto Loan Application Portal

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS applications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255)   NOT NULL,
  mobile      VARCHAR(20)    NOT NULL,
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  purpose     TEXT           NOT NULL,
  language    VARCHAR(50)    NOT NULL CHECK (language IN ('Hindi', 'Tamil', 'Telugu', 'Marathi', 'English')),
  status      VARCHAR(20)    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_applications_status     ON applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_name       ON applications (name);
CREATE INDEX IF NOT EXISTS idx_applications_mobile     ON applications (mobile);
