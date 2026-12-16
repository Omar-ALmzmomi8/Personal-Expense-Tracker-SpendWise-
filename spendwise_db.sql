-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- مضيف: 127.0.0.1
-- وقت الجيل: 14 ديسمبر 2026 الساعة 01:41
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
-- قاعدة بيانات: `spendwise_db`
--

-- --------------------------------------------------------

--
-- بنية الجدول `budgets`
--

CREATE TABLE `budgets` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `category_id` bigint(20) NOT NULL,
  `monthly_limit` decimal(12,2) NOT NULL,
  `budget_month` int(11) NOT NULL,
  `budget_year` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- إرجاع أو استيراد بيانات الجدول `budgets`
--

INSERT INTO `budgets` (`id`, `user_id`, `category_id`, `monthly_limit`, `budget_month`, `budget_year`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 1500.00, 12, 2026, '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(2, 2, 2, 600.00, 12, 2026, '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(3, 2, 3, 500.00, 12, 2026, '2026-12-14 00:37:11', '2026-12-14 00:37:11');

-- --------------------------------------------------------

--
-- بنية الجدول `categories`
--

CREATE TABLE `categories` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) DEFAULT NULL,
  `name` varchar(80) NOT NULL,
  `type` varchar(20) NOT NULL DEFAULT 'EXPENSE',
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

--
-- إرجاع أو استيراد بيانات الجدول `categories`
--

INSERT INTO `categories` (`id`, `user_id`, `name`, `type`, `description`, `created_at`) VALUES
(1, NULL, 'طعام ومطاعم', 'EXPENSE', 'المقاضي اليومية والمطاعم والمقاهي', '2026-12-14 00:37:11'),
(2, NULL, 'مواصلات ووقود', 'EXPENSE', 'البنزين والصيانة والتنقل', '2026-12-14 00:37:11'),
(3, NULL, 'فواتير واشتراكات', 'EXPENSE', 'الكهرباء والإنترنت والاشتراكات الشهرية', '2026-12-14 00:37:11'),
(4, NULL, 'تسوق', 'EXPENSE', 'الملابس والمشتريات الشخصية', '2026-12-14 00:37:11'),
(5, NULL, 'ترفيه', 'EXPENSE', 'الفعاليات والأنشطة والطلعات', '2026-12-14 00:37:11'),
(6, NULL, 'راتب ودخل', 'INCOME', 'الدخل الشهري الأساسي أو الإضافي', '2026-12-14 00:37:11');

-- --------------------------------------------------------

--
-- بنية الجدول `expenses`
--

CREATE TABLE `expenses` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `category_id` bigint(20) NOT NULL,
  `title` varchar(150) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `expense_date` date NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- إرجاع أو استيراد بيانات الجدول `expenses`
--

INSERT INTO `expenses` (`id`, `user_id`, `category_id`, `title`, `amount`, `expense_date`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 'مقاضي السوبرماركت', 245.50, '2026-12-03', 'مشتريات الأسبوع الأول', '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(2, 2, 2, 'تعبئة بنزين', 120.00, '2026-12-06', 'تعبئة خزان الوقود', '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(3, 2, 3, 'فاتورة الإنترنت', 299.00, '2026-12-01', 'الاشتراك الشهري', '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(4, 2, 5, 'طلعة نهاية الأسبوع', 85.00, '2026-12-10', 'قهوة وعشاء', '2026-12-14 00:37:11', '2026-12-14 00:37:11');

-- --------------------------------------------------------

--
-- بنية الجدول `users`
--

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'USER',
  `status` varchar(20) NOT NULL DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- إرجاع أو استيراد بيانات الجدول `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Khalid Admin', 'admin@spendwise.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', 'ACTIVE', '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(2, 'Faisal Al-Harbi', 'faisal@spendwise.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 'ACTIVE', '2026-12-14 00:37:11', '2026-12-14 00:37:11'),
(3, 'Reported User', 'reported@spendwise.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER', 'REPORTED', '2026-12-14 00:37:11', '2026-12-14 00:37:11');

--
-- Indexes for dumped tables
--

--
-- فهارس للجدول `budgets`
--
ALTER TABLE `budgets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_budgets_user_cat_period` (`user_id`,`category_id`,`budget_month`,`budget_year`),
  ADD KEY `fk_budgets_category` (`category_id`);

--
-- فهارس للجدول `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_categories_user_name` (`user_id`,`name`);

--
-- فهارس للجدول `expenses`
--
ALTER TABLE `expenses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_expenses_user_date` (`user_id`,`expense_date`),
  ADD KEY `idx_expenses_category` (`category_id`);

--
-- فهارس للجدول `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `budgets`
--
ALTER TABLE `budgets`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `expenses`
--
ALTER TABLE `expenses`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- القيود المفروضة على الجداول الملقاة
--

--
-- قيود الجداول `budgets`
--
ALTER TABLE `budgets`
  ADD CONSTRAINT `fk_budgets_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_budgets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- قيود الجداول `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `fk_categories_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- قيود الجداول `expenses`
--
ALTER TABLE `expenses`
  ADD CONSTRAINT `fk_expenses_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `fk_expenses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
