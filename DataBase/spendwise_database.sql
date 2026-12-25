-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- مضيف: 127.0.0.1
-- وقت الجيل: 24 ديسمبر 2026 الساعة 11:51
-- إصدار الخادم: 10.11.16-MariaDB
-- نسخة PHP: 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- قاعدة بيانات: `spendwise_database`
--

-- --------------------------------------------------------

--
-- بنية الجدول `budgets`
--

CREATE TABLE `budgets` (
  `id` bigint(20) NOT NULL,
  `limit_amount` decimal(12,2) NOT NULL,
  `budget_month` varchar(7) NOT NULL,
  `category_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `budgets`
--

INSERT INTO `budgets` (`id`, `limit_amount`, `budget_month`, `category_id`, `user_id`) VALUES
(4, 22.00, '2026-12', 4, 9);

-- --------------------------------------------------------

--
-- بنية الجدول `categories`
--

CREATE TABLE `categories` (
  `id` bigint(20) NOT NULL,
  `is_default` bit(1) NOT NULL,
  `name` varchar(60) NOT NULL,
  `user_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `categories`
--

INSERT INTO `categories` (`id`, `is_default`, `name`, `user_id`) VALUES
(1, b'1', 'Food', NULL),
(2, b'1', 'Transport', NULL),
(3, b'1', 'Entertainment', NULL),
(4, b'1', 'Shopping', NULL),
(5, b'1', 'Bills', NULL),
(6, b'1', 'Health', NULL),
(7, b'1', 'Other', NULL);

-- --------------------------------------------------------

--
-- بنية الجدول `expenses`
--

CREATE TABLE `expenses` (
  `id` bigint(20) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `expense_date` date NOT NULL,
  `note` varchar(255) DEFAULT NULL,
  `category_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `expenses`
--

INSERT INTO `expenses` (`id`, `amount`, `expense_date`, `note`, `category_id`, `user_id`) VALUES
(4, 55.00, '2026-11-30', 'oooo', 4, 9),
(5, 96.00, '2026-12-24', 'oooo', 3, 9),
(7, 99.00, '2026-12-05', NULL, 6, 9),
(8, 60.00, '2026-12-24', NULL, 4, 9);

-- --------------------------------------------------------

--
-- بنية الجدول `reminders`
--

CREATE TABLE `reminders` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `message` varchar(255) NOT NULL,
  `is_read` bit(1) NOT NULL,
  `reminder_date` date NOT NULL,
  `user_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `reminders`
--

INSERT INTO `reminders` (`id`, `created_at`, `message`, `is_read`, `reminder_date`, `user_id`) VALUES
(1, '2026-12-23 21:51:16.000000', 'You have not recorded any expenses today. Take a minute to add what you spent.', b'0', '2026-12-23', 1);

-- --------------------------------------------------------

--
-- بنية الجدول `users`
--

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `active` bit(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `email` varchar(150) NOT NULL,
  `name` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('ADMIN','USER') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `users`
--

INSERT INTO `users` (`id`, `active`, `created_at`, `email`, `name`, `password_hash`, `role`) VALUES
(1, b'1', '2026-12-23 14:21:48.000000', 'admin@spendwise.local', 'Administrator', '$2a$10$fMabfY.E8ekXYSQCLJOCbeGwDWxjpok9/IrERQBiUQQoAfWCh6JHu', 'ADMIN'),
(9, b'1', '2026-12-24 02:41:48.000000', 'moory787@hotmil.com', 'mnb', '$2a$10$ubgMoWlPcVoKt2wxqy4Zpurpr1l47yKzSuyCUFtwiWV0.4rrOZq8u', 'USER');

--
-- Indexes for dumped tables
--

--
-- فهارس للجدول `budgets`
--
ALTER TABLE `budgets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_budget_user_cat_month` (`user_id`,`category_id`,`budget_month`),
  ADD KEY `FKn7qib00712y8dwelmqfwis6ka` (`category_id`);

--
-- فهارس للجدول `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKghuylkwuedgl2qahxjt8g41kb` (`user_id`);

--
-- فهارس للجدول `expenses`
--
ALTER TABLE `expenses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_expense_user_date` (`user_id`,`expense_date`),
  ADD KEY `FKjao23ohq935a4qrorwwsen0lr` (`category_id`);

--
-- فهارس للجدول `reminders`
--
ALTER TABLE `reminders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKgibc0ij0e4s7bkldn4xybaanb` (`user_id`);

--
-- فهارس للجدول `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `budgets`
--
ALTER TABLE `budgets`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `expenses`
--
ALTER TABLE `expenses`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `reminders`
--
ALTER TABLE `reminders`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- القيود المفروضة على الجداول الملقاة
--

--
-- قيود الجداول `budgets`
--
ALTER TABLE `budgets`
  ADD CONSTRAINT `FKln0tm5tgf3f9q3sp9sa5m8m7b` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKn7qib00712y8dwelmqfwis6ka` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- قيود الجداول `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `FKghuylkwuedgl2qahxjt8g41kb` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- قيود الجداول `expenses`
--
ALTER TABLE `expenses`
  ADD CONSTRAINT `FKhpk0n2cbnfiuu5nrgl0ika3hq` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKjao23ohq935a4qrorwwsen0lr` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- قيود الجداول `reminders`
--
ALTER TABLE `reminders`
  ADD CONSTRAINT `FKgibc0ij0e4s7bkldn4xybaanb` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
