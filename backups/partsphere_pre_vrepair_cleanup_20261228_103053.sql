-- MySQL dump 10.13  Distrib 8.4.7, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: partsphere
-- ------------------------------------------------------
-- Server version	8.4.7

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `user_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_role` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `audit_logs_user_id_foreign` (`user_id`),
  KEY `audit_logs_entity_type_entity_id_index` (`entity_type`,`entity_id`),
  KEY `audit_logs_user_role_index` (`user_role`),
  KEY `audit_logs_action_index` (`action`),
  KEY `audit_logs_module_index` (`module`),
  CONSTRAINT `audit_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=318 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (284,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_CREATED','catalogue','App\\Models\\PartCategory','75','Created category \'Condenser Coil\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:17:19','2026-12-26 06:17:19'),(285,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_UPDATED','catalogue','App\\Models\\PartCategory','75','Updated \'AC Parts\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:18:02','2026-12-26 06:18:02'),(286,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','76','Created subcategory \'Condenser\' under \'AC Parts\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:18:21','2026-12-26 06:18:21'),(287,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','17','Created part \'Copper Condenser Coil\' (AC Parts) as OUR_STOCK.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:19:38','2026-12-26 06:19:38'),(288,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','77','Created subcategory \'Evaporator\' under \'AC Parts\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:20:10','2026-12-26 06:20:10'),(289,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_CREATED','suppliers','App\\Models\\Vendor','15','Created active supplier supp (SUP-2026-6YIEE) directly by Super Admin.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:21:38','2026-12-26 06:21:38'),(290,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','18','Created part \'Indoor Evaporator Coil\' (AC Parts) as SUPPLIER_STOCK.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:23:29','2026-12-26 06:23:29'),(291,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9080280818.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"9080280818\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-26 06:24:29','2026-12-26 06:24:29'),(292,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','21','Technician Ganthimathi Murugan (Sri Murugan Sphere Parts) registered (mobile verification: VERIFIED).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"city\": \"Surandai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-26 06:25:48','2026-12-26 06:25:48'),(293,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','39','Uploaded Live Selfie via CAMERA.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-26 06:26:05','2026-12-26 06:26:05'),(294,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','40','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-26 06:26:13','2026-12-26 06:26:13'),(295,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','41','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-26 06:26:17','2026-12-26 06:26:17'),(296,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','42','Uploaded Identity Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-26 06:26:21','2026-12-26 06:26:21'),(297,24,'Ganthimathi Murugan','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','21','Technician Ganthimathi Murugan submitted all 4 required documents for verification.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"to_status\": \"PENDING\", \"from_status\": \"PENDING\"}','2026-12-26 06:26:24','2026-12-26 06:26:24'),(298,24,'Ganthimathi Murugan','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','24','User ganthimurugan1977@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:26:31','2026-12-26 06:26:31'),(299,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','21','Sri Murugan Sphere Parts transitioned from PENDING to VERIFIED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"PENDING\"}','2026-12-26 06:27:05','2026-12-26 06:27:05'),(300,24,'Ganthimathi Murugan','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','24','User ganthimurugan1977@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-26 06:27:52','2026-12-26 06:27:52'),(301,24,'Ganthimathi Murugan','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','14','Parts request PR-20261226-3KUM7 submitted by Sri Murugan Sphere Parts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:29:39','2026-12-26 06:29:39'),(302,24,'Ganthimathi Murugan','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','15','Parts request PR-20261226-OQU6N submitted by Sri Murugan Sphere Parts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:31:34','2026-12-26 06:31:34'),(303,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','13','Created quotation QT-20261226-R1-AEAT (rev 1) for PR-20261226-OQU6N.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:32:59','2026-12-26 06:32:59'),(304,24,'Ganthimathi Murugan','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','16','Quotation QT-20261226-R1-AEAT accepted. Order ORD-20261226-LL8WJ and Invoice PS-INV-20261226-00001-HUI generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:33:08','2026-12-26 06:33:08'),(305,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','11','Uploaded PACKING_VIDEO for order ORD-20261226-LL8WJ.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:33:52','2026-12-26 06:33:52'),(306,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','8','Order ORD-20261226-LL8WJ marked SHIPPED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:34:00','2026-12-26 06:34:00'),(307,24,'Ganthimathi Murugan','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','16','Technician confirmed delivery for ORD-20261226-LL8WJ. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review\": \"thank u\"}','2026-12-26 06:34:54','2026-12-26 06:34:54'),(308,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','16','Payment confirmed SUCCESS for order ORD-20261226-LL8WJ.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:35:35','2026-12-26 06:35:35'),(309,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','14','Created quotation QT-20261226-R1-O1SE (rev 1) for PR-20261226-3KUM7.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:36:44','2026-12-26 06:36:44'),(310,24,'Ganthimathi Murugan','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','17','Quotation QT-20261226-R1-O1SE accepted. Order ORD-20261226-WFPIB and Invoice PS-INV-20261226-00002-ESK generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:37:05','2026-12-26 06:37:05'),(311,24,'Ganthimathi Murugan','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','16','Parts request PR-20261226-ILL8A submitted by Sri Murugan Sphere Parts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:41:15','2026-12-26 06:41:15'),(312,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','15','Created quotation QT-20261226-R1-DYPY (rev 1) for PR-20261226-ILL8A.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 06:41:42','2026-12-26 06:41:42'),(313,1,'PARTSPHERE Administrator','SUPER_ADMIN','PARTS_BULK_IMPORTED','catalogue',NULL,NULL,'Bulk Excel import completed: 5 imported, 0 failed.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"failed\": 0, \"imported\": 5}','2026-12-26 07:01:13','2026-12-26 07:01:13'),(314,1,'PARTSPHERE Administrator','SUPER_ADMIN','PARTS_BULK_IMAGES_UPLOADED','catalogue',NULL,NULL,'Bulk image upload completed: 5 uploaded, 0 unmatched, 0 ambiguous, 0 failed.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"failed_count\": 0, \"total_selected\": 5, \"uploaded_count\": 5, \"ambiguous_count\": 0, \"unmatched_count\": 0}','2026-12-26 07:33:40','2026-12-26 07:33:40'),(315,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGOUT','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:24:55','2026-12-27 23:24:55'),(316,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-27 23:25:16','2026-12-27 23:25:16'),(317,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','17','Payment confirmed SUCCESS for order ORD-20261226-WFPIB.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:27:34','2026-12-27 23:27:34');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` VALUES ('partsphere_cache_5a1860cd025541c896624da43efe55f6','i:5;',1798433758),('partsphere_cache_5a1860cd025541c896624da43efe55f6:timer','i:1798433758;',1798433758),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba','i:1;',1798433774),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba:timer','i:1798433774;',1798433774),('partsphere_cache_chat:hb:1','b:1;',1798433781),('partsphere_cache_chat:hb:24','b:1;',1798290040),('partsphere_cache_d1b2a71c2ac25438862edb55279be996','i:7;',1798433806),('partsphere_cache_d1b2a71c2ac25438862edb55279be996:timer','i:1798433806;',1798433806),('partsphere_cache_d45b854094dddc20aa01fd2bbe94f49f','i:4;',1798293960),('partsphere_cache_d45b854094dddc20aa01fd2bbe94f49f:timer','i:1798293960;',1798293960),('vrepair_cache_chat:hb:1','b:1;',1798433938),('vrepair_cache_d1b2a71c2ac25438862edb55279be996','i:10;',1798433935),('vrepair_cache_d1b2a71c2ac25438862edb55279be996:timer','i:1798433935;',1798433935);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `conversation_participants`
--

DROP TABLE IF EXISTS `conversation_participants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `conversation_participants` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MEMBER',
  `joined_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_read_message_id` bigint unsigned DEFAULT NULL,
  `last_read_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `conversation_participants_conversation_id_user_id_unique` (`conversation_id`,`user_id`),
  KEY `conversation_participants_user_id_foreign` (`user_id`),
  KEY `conversation_participants_last_read_message_id_index` (`last_read_message_id`),
  KEY `conversation_participants_is_active_index` (`is_active`),
  CONSTRAINT `conversation_participants_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conversation_participants_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversation_participants`
--

LOCK TABLES `conversation_participants` WRITE;
/*!40000 ALTER TABLE `conversation_participants` DISABLE KEYS */;
INSERT INTO `conversation_participants` VALUES (24,9,1,'ADMIN','2026-12-26 11:45:55',NULL,NULL,1,'2026-12-26 06:15:55','2026-12-26 06:15:55'),(25,9,24,'MEMBER','2026-12-26 06:27:10',NULL,NULL,1,'2026-12-26 06:27:10','2026-12-26 06:27:10'),(26,10,1,'ADMIN','2026-12-26 06:34:00',23,'2026-12-26 07:34:21',1,'2026-12-26 06:34:00','2026-12-27 23:27:34'),(27,10,24,'MEMBER','2026-12-26 06:34:00',20,'2026-12-26 06:34:10',1,'2026-12-26 06:34:00','2026-12-27 23:27:34');
/*!40000 ALTER TABLE `conversation_participants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `conversations`
--

DROP TABLE IF EXISTS `conversations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `conversations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `slug` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `last_message_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `conversations_slug_unique` (`slug`),
  KEY `conversations_created_by_foreign` (`created_by`),
  KEY `conversations_type_index` (`type`),
  KEY `conversations_last_message_at_index` (`last_message_at`),
  CONSTRAINT `conversations_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversations`
--

LOCK TABLES `conversations` WRITE;
/*!40000 ALTER TABLE `conversations` DISABLE KEYS */;
INSERT INTO `conversations` VALUES (9,'GROUP','All Technicians','all-technicians',1,NULL,'2026-12-26 06:15:55','2026-12-26 06:15:55'),(10,'DIRECT','Ganthimathi Murugan',NULL,1,'2026-12-27 23:27:34','2026-12-26 06:34:00','2026-12-27 23:27:34');
/*!40000 ALTER TABLE `conversations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_evidence`
--

DROP TABLE IF EXISTS `delivery_evidence`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_evidence` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `shipment_id` bigint unsigned DEFAULT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `evidence_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `disk` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'private',
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL,
  `quantity_ok` tinyint(1) DEFAULT NULL,
  `condition_ok` tinyint(1) DEFAULT NULL,
  `receipt_confirmed` tinyint(1) NOT NULL DEFAULT '0',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `confirmed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `delivery_evidence_order_id_foreign` (`order_id`),
  KEY `delivery_evidence_shipment_id_foreign` (`shipment_id`),
  KEY `delivery_evidence_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `delivery_evidence_evidence_type_index` (`evidence_type`),
  CONSTRAINT `delivery_evidence_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `delivery_evidence_shipment_id_foreign` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `delivery_evidence_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_evidence`
--

LOCK TABLES `delivery_evidence` WRITE;
/*!40000 ALTER TABLE `delivery_evidence` DISABLE KEYS */;
INSERT INTO `delivery_evidence` VALUES (9,16,8,21,'UNBOXING_VIDEO','private','delivery/16/06a11f65-a6c1-43e4-9b87-53184eed8fe2.webm','7855142-uhd_3840_2160_25fps-compressed.webm','video/webm',1285533,1,1,1,NULL,'2026-12-26 06:34:54','2026-12-26 06:34:38','2026-12-26 06:34:54');
/*!40000 ALTER TABLE `delivery_evidence` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `disputes`
--

DROP TABLE IF EXISTS `disputes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `disputes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `dispute_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` bigint unsigned NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `reason_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `evidence_paths` json DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OPEN',
  `admin_resolution_notes` text COLLATE utf8mb4_unicode_ci,
  `resolved_by` bigint unsigned DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `disputes_dispute_number_unique` (`dispute_number`),
  KEY `disputes_order_id_foreign` (`order_id`),
  KEY `disputes_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `disputes_resolved_by_foreign` (`resolved_by`),
  KEY `disputes_reason_type_index` (`reason_type`),
  KEY `disputes_status_index` (`status`),
  CONSTRAINT `disputes_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `disputes_resolved_by_foreign` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `disputes_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `disputes`
--

LOCK TABLES `disputes` WRITE;
/*!40000 ALTER TABLE `disputes` DISABLE KEYS */;
/*!40000 ALTER TABLE `disputes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoice_items`
--

DROP TABLE IF EXISTS `invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoice_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `invoice_id` bigint unsigned NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hsn_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` int unsigned NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `gst_rate` decimal(5,2) NOT NULL DEFAULT '18.00',
  `gst_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `line_total` decimal(12,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `invoice_items_invoice_id_foreign` (`invoice_id`),
  CONSTRAINT `invoice_items_invoice_id_foreign` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (15,13,'Indoor Evaporator Coil (Generic)','AC-EVA-001',NULL,1,3500.00,1.00,35.00,3535.00,'2026-12-26 06:33:08','2026-12-26 06:33:08'),(16,14,'Universal AC Remote (Generic)','AC-REM-001',NULL,1,3000.00,0.00,0.00,3000.00,'2026-12-26 06:37:04','2026-12-26 06:37:04');
/*!40000 ALTER TABLE `invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `invoice_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `invoice_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` bigint unsigned NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `invoice_date` date NOT NULL,
  `company_snapshot` json NOT NULL,
  `buyer_snapshot` json NOT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gst_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `courier_charges` decimal(12,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `grand_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `payment_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `packed_date` date DEFAULT NULL,
  `shipped_date` date DEFAULT NULL,
  `delivered_date` date DEFAULT NULL,
  `courier_company` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tracking_number` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pdf_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_locked` tinyint(1) NOT NULL DEFAULT '0',
  `generated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoices_order_id_invoice_type_unique` (`order_id`,`invoice_type`),
  UNIQUE KEY `invoices_invoice_number_unique` (`invoice_number`),
  KEY `invoices_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `invoices_generated_by_foreign` (`generated_by`),
  KEY `invoices_invoice_type_index` (`invoice_type`),
  KEY `invoices_invoice_date_index` (`invoice_date`),
  KEY `invoices_payment_status_index` (`payment_status`),
  CONSTRAINT `invoices_generated_by_foreign` FOREIGN KEY (`generated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `invoices_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `invoices_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (13,'PS-INV-20261226-00001-HUI','ORDER',16,21,'2026-12-26','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"Ganthimathi Murugan\", \"email\": \"ganthimurugan1977@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966\", \"pincode\": \"678966\", \"workshop_name\": \"Sri Murugan Sphere Parts\"}',3500.00,35.00,0.00,0.00,3535.00,'SUCCESS','2026-12-26','2026-12-26','2026-12-26',NULL,NULL,'invoices/ORDER/PS-INV-20261226-00001-HUI.pdf',0,24,'2026-12-26 06:33:08','2026-12-26 06:35:35'),(14,'PS-INV-20261226-00002-ESK','ORDER',17,21,'2026-12-26','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"Ganthimathi Murugan\", \"email\": \"ganthimurugan1977@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966\", \"pincode\": \"678966\", \"workshop_name\": \"Sri Murugan Sphere Parts\"}',3000.00,0.00,0.00,0.00,3000.00,'SUCCESS',NULL,NULL,NULL,NULL,NULL,'invoices/ORDER/PS-INV-20261226-00002-ESK.pdf',0,24,'2026-12-26 06:37:04','2026-12-27 23:27:28');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `message_attachments`
--

DROP TABLE IF EXISTS `message_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `message_attachments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `message_id` bigint unsigned NOT NULL,
  `disk` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'private',
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `message_attachments_message_id_foreign` (`message_id`),
  CONSTRAINT `message_attachments_message_id_foreign` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_attachments`
--

LOCK TABLES `message_attachments` WRITE;
/*!40000 ALTER TABLE `message_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `message_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `message_reads`
--

DROP TABLE IF EXISTS `message_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `message_reads` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `message_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `read_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `message_reads_message_id_user_id_unique` (`message_id`,`user_id`),
  KEY `message_reads_user_id_foreign` (`user_id`),
  CONSTRAINT `message_reads_message_id_foreign` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `message_reads_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_reads`
--

LOCK TABLES `message_reads` WRITE;
/*!40000 ALTER TABLE `message_reads` DISABLE KEYS */;
INSERT INTO `message_reads` VALUES (9,20,24,'2026-12-26 06:34:06'),(10,21,1,'2026-12-26 06:35:00');
/*!40000 ALTER TABLE `message_reads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint unsigned NOT NULL,
  `sender_id` bigint unsigned NOT NULL,
  `reply_to_id` bigint unsigned DEFAULT NULL,
  `body` text COLLATE utf8mb4_unicode_ci,
  `message_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TEXT',
  `is_pinned` tinyint(1) NOT NULL DEFAULT '0',
  `pinned_by` bigint unsigned DEFAULT NULL,
  `pinned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `messages_sender_id_foreign` (`sender_id`),
  KEY `messages_reply_to_id_foreign` (`reply_to_id`),
  KEY `messages_pinned_by_foreign` (`pinned_by`),
  KEY `messages_conversation_id_id_index` (`conversation_id`,`id`),
  KEY `messages_is_pinned_index` (`is_pinned`),
  CONSTRAINT `messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `messages_pinned_by_foreign` FOREIGN KEY (`pinned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `messages_reply_to_id_foreign` FOREIGN KEY (`reply_to_id`) REFERENCES `messages` (`id`) ON DELETE SET NULL,
  CONSTRAINT `messages_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (20,10,1,NULL,'📦 Order ORD-20261226-LL8WJ has been SHIPPED. View Order Details: /technician/orders/16 [[PACKING_VIDEO:11]]','TEXT',0,NULL,NULL,'2026-12-26 06:34:00','2026-12-26 06:34:00',NULL),(21,10,24,NULL,'✅ Delivery confirmed for order ORD-20261226-LL8WJ. Unboxing video & review submitted. Status: DELIVERED. /admin/orders/16 [[UNBOXING_VIDEO:9]]','TEXT',0,NULL,NULL,'2026-12-26 06:34:54','2026-12-26 06:34:54',NULL),(22,10,1,NULL,'hhiiii','TEXT',0,NULL,NULL,'2026-12-26 06:35:09','2026-12-26 06:35:09',NULL),(23,10,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261226-LL8WJ. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-26 06:35:35','2026-12-26 06:35:35',NULL),(24,10,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261226-WFPIB. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-27 23:27:34','2026-12-27 23:27:34',NULL);
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_23_100707_create_personal_access_tokens_table',1),(5,'2026_12_23_110001_add_partsphere_columns_to_users_table',1),(6,'2026_12_23_110002_create_technician_tables',1),(7,'2026_12_23_110003_create_vendor_tables',1),(8,'2026_12_23_110004_create_catalogue_tables',1),(9,'2026_12_23_110005_create_inventory_tables',1),(10,'2026_12_23_110006_create_request_and_quotation_tables',1),(11,'2026_12_23_110007_create_procurement_tables',1),(12,'2026_12_23_110008_create_order_payment_invoice_tables',1),(13,'2026_12_23_110009_create_fulfilment_and_dispute_tables',1),(14,'2026_12_23_110010_create_system_tables',1),(15,'2026_12_23_120001_create_otp_verifications_table',1),(16,'2026_12_23_130001_add_phase3_to_7_columns',2),(17,'2026_12_23_140001_add_profile_and_security_columns_to_users_table',3),(18,'2026_12_23_150001_add_otp_status_and_email_tracking_columns',4),(19,'2026_12_23_160001_upgrade_to_universal_sphere_parts',5),(20,'2026_12_23_180001_workflow_simplification_and_enhancements',6),(21,'2026_12_24_120001_create_chat_tables',7),(22,'2026_12_24_140001_simplify_order_workflow_columns',8),(23,'2026_12_26_160500_drop_min_stock_alert_from_parts',9);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `event_type` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `severity` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'info',
  `action_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `email_delivery_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `email_sent_at` timestamp NULL DEFAULT NULL,
  `email_error` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id_foreign` (`user_id`),
  KEY `notifications_event_type_index` (`event_type`),
  KEY `notifications_read_at_index` (`read_at`),
  KEY `notifications_email_delivery_status_index` (`email_delivery_status`),
  CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=159 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (141,24,'TECHNICIAN_REGISTERED','Registration Completed','Registration successful. Your account is waiting for Super Admin approval.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:26:24','2026-12-26 06:26:24'),(142,1,'TECHNICIAN_REGISTERED','New Technician Registration Completed','Technician Ganthimathi Murugan (Sri Murugan Sphere Parts, Surandai) completed all 4 registration steps and is awaiting approval.','warning','/admin/technicians/21','{\"technician_profile_id\": 21}','SENT','2026-12-26 06:26:28',NULL,'2026-12-27 23:25:37','2026-12-26 06:26:24','2026-12-27 23:25:37'),(143,24,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success',NULL,NULL,'SENT','2026-12-26 06:27:10',NULL,NULL,'2026-12-26 06:27:05','2026-12-26 06:27:10'),(144,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Sphere Parts submitted PR-20261226-3KUM7 (Multiple AC models).','warning','/admin/parts-requests',NULL,'SENT','2026-12-26 06:29:44',NULL,'2026-12-27 23:25:37','2026-12-26 06:29:39','2026-12-27 23:25:37'),(145,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Sphere Parts submitted PR-20261226-OQU6N (1.5 Ton Split AC).','warning','/admin/parts-requests',NULL,'SENT','2026-12-26 06:31:38',NULL,'2026-12-27 23:25:37','2026-12-26 06:31:34','2026-12-27 23:25:37'),(146,24,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261226-R1-AEAT for PR-20261226-OQU6N is ready for review (Rs. 3535).','info','/technician/quotations',NULL,'SENT','2026-12-26 06:32:59',NULL,NULL,'2026-12-26 06:32:54','2026-12-26 06:32:59'),(147,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261226-LL8WJ confirmed. Invoice PS-INV-20261226-00001-HUI generated (Payment PENDING).','success','/admin/orders/16',NULL,'SKIPPED',NULL,NULL,'2026-12-27 23:25:37','2026-12-26 06:33:08','2026-12-27 23:25:37'),(148,24,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261226-LL8WJ is confirmed. Invoice PS-INV-20261226-00001-HUI is available under My Orders.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:33:08','2026-12-26 06:33:08'),(149,24,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261226-LL8WJ has been SHIPPED. View packing video in Order Details.','info','/technician/orders/16',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:34:00','2026-12-26 06:34:00'),(150,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261226-LL8WJ marked DELIVERED by technician. Review: thank u','success','/admin/orders/16',NULL,'SKIPPED',NULL,NULL,'2026-12-27 23:25:37','2026-12-26 06:34:54','2026-12-27 23:25:37'),(151,24,'CHAT_MESSAGE','Message from PARTSPHERE Administrator','PARTSPHERE Administrator: hhiiii','info','/technician/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:35:09','2026-12-26 06:35:09'),(152,24,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261226-LL8WJ has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:35:35','2026-12-26 06:35:35'),(153,24,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261226-R1-O1SE for PR-20261226-3KUM7 is ready for review (Rs. 3000).','info','/technician/quotations',NULL,'SENT','2026-12-26 06:36:44',NULL,NULL,'2026-12-26 06:36:38','2026-12-26 06:36:44'),(154,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261226-WFPIB confirmed. Invoice PS-INV-20261226-00002-ESK generated (Payment PENDING).','success','/admin/orders/17',NULL,'SKIPPED',NULL,NULL,'2026-12-27 23:25:37','2026-12-26 06:37:05','2026-12-27 23:25:37'),(155,24,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261226-WFPIB is confirmed. Invoice PS-INV-20261226-00002-ESK is available under My Orders.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 06:37:05','2026-12-26 06:37:05'),(156,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Sphere Parts submitted PR-20261226-ILL8A (Split AC).','warning','/admin/parts-requests',NULL,'SENT','2026-12-26 06:41:20',NULL,'2026-12-27 23:25:37','2026-12-26 06:41:15','2026-12-27 23:25:37'),(157,24,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261226-R1-DYPY for PR-20261226-ILL8A is ready for review (Rs. 4040).','info','/technician/quotations',NULL,'SENT','2026-12-26 06:41:42',NULL,NULL,'2026-12-26 06:41:37','2026-12-26 06:41:42'),(158,24,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261226-WFPIB has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:27:34','2026-12-27 23:27:34');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `part_id` bigint unsigned DEFAULT NULL,
  `part_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` int unsigned NOT NULL,
  `reserved_quantity` int unsigned NOT NULL DEFAULT '0',
  `unit_price` decimal(12,2) NOT NULL,
  `gst_rate` decimal(5,2) NOT NULL DEFAULT '18.00',
  `gst_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `line_total` decimal(12,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_foreign` (`order_id`),
  KEY `order_items_part_id_foreign` (`part_id`),
  CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (11,16,18,'Indoor Evaporator Coil','Generic','AC-EVA-001',1,1,3500.00,1.00,35.00,3535.00,'2026-12-26 06:33:08','2026-12-26 06:33:08'),(12,17,NULL,'Universal AC Remote','Generic','AC-REM-001',1,0,3000.00,0.00,0.00,3000.00,'2026-12-26 06:37:04','2026-12-26 06:37:04');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quotation_id` bigint unsigned NOT NULL,
  `parts_request_id` bigint unsigned NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gst_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `courier_charges` decimal(12,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `grand_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `delivery_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(35) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CONFIRMED',
  `payment_status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `confirmed_at` timestamp NULL DEFAULT NULL,
  `packed_at` timestamp NULL DEFAULT NULL,
  `payment_verified_at` timestamp NULL DEFAULT NULL,
  `payment_confirmed_at` timestamp NULL DEFAULT NULL,
  `payment_confirmed_by` bigint unsigned DEFAULT NULL,
  `dispatched_at` timestamp NULL DEFAULT NULL,
  `shipped_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `technician_review` text COLLATE utf8mb4_unicode_ci,
  `completed_at` timestamp NULL DEFAULT NULL,
  `completed_by` bigint unsigned DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `cancellation_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_order_number_unique` (`order_number`),
  UNIQUE KEY `orders_quotation_id_unique` (`quotation_id`),
  KEY `orders_parts_request_id_foreign` (`parts_request_id`),
  KEY `orders_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `orders_status_index` (`status`),
  KEY `orders_payment_confirmed_by_foreign` (`payment_confirmed_by`),
  KEY `orders_completed_by_foreign` (`completed_by`),
  KEY `orders_payment_status_index` (`payment_status`),
  CONSTRAINT `orders_completed_by_foreign` FOREIGN KEY (`completed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `orders_parts_request_id_foreign` FOREIGN KEY (`parts_request_id`) REFERENCES `parts_requests` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `orders_payment_confirmed_by_foreign` FOREIGN KEY (`payment_confirmed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `orders_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `orders_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (16,'ORD-20261226-LL8WJ',13,15,21,3500.00,35.00,0.00,0.00,3535.00,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966','Ganthimathi Murugan','9080280818','DELIVERED','SUCCESS','2026-12-26 06:33:07','2026-12-26 06:33:51','2026-12-26 06:35:35','2026-12-26 06:35:35',1,'2026-12-26 06:34:00','2026-12-26 06:34:00','2026-12-26 06:34:54','thank u',NULL,NULL,NULL,NULL,'2026-12-26 06:33:07','2026-12-26 06:35:35',NULL),(17,'ORD-20261226-WFPIB',14,14,21,3000.00,0.00,0.00,0.00,3000.00,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966','Ganthimathi Murugan','9080280818','CONFIRMED','SUCCESS','2026-12-26 06:37:04',NULL,'2026-12-27 23:27:28','2026-12-27 23:27:28',1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-26 06:37:04','2026-12-27 23:27:28',NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `otp_verifications`
--

DROP TABLE IF EXISTS `otp_verifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `otp_verifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `purpose` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TECHNICIAN_REGISTRATION',
  `otp_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` timestamp NOT NULL,
  `attempts` tinyint unsigned NOT NULL DEFAULT '0',
  `max_attempts` tinyint unsigned NOT NULL DEFAULT '5',
  `resend_available_at` timestamp NOT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verification_token_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verification_token_expires_at` timestamp NULL DEFAULT NULL,
  `consumed_at` timestamp NULL DEFAULT NULL,
  `provider` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'disabled',
  `delivery_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `otp_mobile_purpose_verified_idx` (`mobile`,`purpose`,`verified_at`),
  KEY `otp_verifications_mobile_index` (`mobile`),
  KEY `otp_verifications_purpose_index` (`purpose`),
  KEY `otp_verifications_expires_at_index` (`expires_at`),
  KEY `otp_verifications_verified_at_index` (`verified_at`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_verifications`
--

LOCK TABLES `otp_verifications` WRITE;
/*!40000 ALTER TABLE `otp_verifications` DISABLE KEYS */;
INSERT INTO `otp_verifications` VALUES (12,'9080280818','TECHNICIAN_REGISTRATION','$2y$12$a1ekTpC4YB46EbxKniAXbO/8/hqcls2OS.sTQSKkjLn8S7iG3iKB.','2026-12-26 06:29:20',0,5,'2026-12-26 06:24:35','2026-12-26 06:24:29','$2y$12$uShvg3lBeOBI5nfRaT7xfez3P7VioP8CTwl6kSCNJeNqoreFAJhbe','2026-12-26 06:54:29','2026-12-26 06:25:47','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-26 06:24:20','2026-12-26 06:25:47');
/*!40000 ALTER TABLE `otp_verifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `packing_evidence`
--

DROP TABLE IF EXISTS `packing_evidence`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `packing_evidence` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `shipment_id` bigint unsigned DEFAULT NULL,
  `part_verified` tinyint(1) NOT NULL DEFAULT '0',
  `part_number_verified` tinyint(1) NOT NULL DEFAULT '0',
  `quantity_verified` tinyint(1) NOT NULL DEFAULT '0',
  `condition_verified` tinyint(1) NOT NULL DEFAULT '0',
  `evidence_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `disk` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'private',
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL,
  `capture_source` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UPLOAD',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `uploaded_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `packing_evidence_order_id_foreign` (`order_id`),
  KEY `packing_evidence_shipment_id_foreign` (`shipment_id`),
  KEY `packing_evidence_uploaded_by_foreign` (`uploaded_by`),
  KEY `packing_evidence_evidence_type_index` (`evidence_type`),
  CONSTRAINT `packing_evidence_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `packing_evidence_shipment_id_foreign` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `packing_evidence_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packing_evidence`
--

LOCK TABLES `packing_evidence` WRITE;
/*!40000 ALTER TABLE `packing_evidence` DISABLE KEYS */;
INSERT INTO `packing_evidence` VALUES (11,16,8,1,0,1,1,'PACKING_VIDEO','private','packing/16/a78e4d6a-f0d2-4c2f-a365-db0392dc699b.webm','7191330-uhd_2560_1080_25fps-compressed.webm','video/webm',1311791,'UPLOAD',NULL,1,'2026-12-26 06:33:51','2026-12-26 06:34:00');
/*!40000 ALTER TABLE `packing_evidence` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `part_categories`
--

DROP TABLE IF EXISTS `part_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `part_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `parent_id` bigint unsigned DEFAULT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(140) COLLATE utf8mb4_unicode_ci NOT NULL,
  `default_hsn_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `default_gst_rate` decimal(5,2) NOT NULL DEFAULT '18.00',
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `part_categories_name_unique` (`name`),
  UNIQUE KEY `part_categories_slug_unique` (`slug`),
  KEY `part_categories_parent_id_foreign` (`parent_id`),
  KEY `part_categories_is_active_index` (`is_active`),
  CONSTRAINT `part_categories_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `part_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `part_categories`
--

LOCK TABLES `part_categories` WRITE;
/*!40000 ALTER TABLE `part_categories` DISABLE KEYS */;
INSERT INTO `part_categories` VALUES (75,NULL,'AC Parts','condenser-coil-n7xi',NULL,0.00,NULL,1,'2026-12-26 06:17:19','2026-12-26 06:18:02',NULL),(76,75,'Condenser','ac-parts-condenser-rucb',NULL,0.00,NULL,1,'2026-12-26 06:18:21','2026-12-26 06:18:21',NULL),(77,75,'Evaporator','ac-parts-evaporator-1ub7',NULL,0.00,NULL,1,'2026-12-26 06:20:10','2026-12-26 06:20:10',NULL),(78,NULL,'Washing Machine','washing-machine-w6yi',NULL,18.00,NULL,1,'2026-12-26 07:01:12','2026-12-26 07:01:12',NULL),(79,78,'Washing Machine Spare Parts','washing-machine-washing-machine-spare-parts-pruq',NULL,18.00,NULL,1,'2026-12-26 07:01:12','2026-12-26 07:01:12',NULL);
/*!40000 ALTER TABLE `part_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `part_compatibilities`
--

DROP TABLE IF EXISTS `part_compatibilities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `part_compatibilities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `part_id` bigint unsigned NOT NULL,
  `vehicle_brand_id` bigint unsigned NOT NULL,
  `vehicle_model_id` bigint unsigned DEFAULT NULL,
  `vehicle_variant_id` bigint unsigned DEFAULT NULL,
  `year_from` smallint unsigned DEFAULT NULL,
  `year_to` smallint unsigned DEFAULT NULL,
  `engine_compatibility` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chassis_compatibility` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fitment_notes` text COLLATE utf8mb4_unicode_ci,
  `is_verified` tinyint(1) NOT NULL DEFAULT '0',
  `verified_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `part_compatibilities_part_id_foreign` (`part_id`),
  KEY `part_compatibilities_vehicle_brand_id_foreign` (`vehicle_brand_id`),
  KEY `part_compatibilities_vehicle_model_id_foreign` (`vehicle_model_id`),
  KEY `part_compatibilities_vehicle_variant_id_foreign` (`vehicle_variant_id`),
  KEY `part_compatibilities_verified_by_foreign` (`verified_by`),
  KEY `part_compatibilities_year_from_index` (`year_from`),
  KEY `part_compatibilities_year_to_index` (`year_to`),
  KEY `part_compatibilities_is_verified_index` (`is_verified`),
  CONSTRAINT `part_compatibilities_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `part_compatibilities_vehicle_brand_id_foreign` FOREIGN KEY (`vehicle_brand_id`) REFERENCES `vehicle_brands` (`id`) ON DELETE CASCADE,
  CONSTRAINT `part_compatibilities_vehicle_model_id_foreign` FOREIGN KEY (`vehicle_model_id`) REFERENCES `vehicle_models` (`id`) ON DELETE CASCADE,
  CONSTRAINT `part_compatibilities_vehicle_variant_id_foreign` FOREIGN KEY (`vehicle_variant_id`) REFERENCES `vehicle_variants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `part_compatibilities_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `part_compatibilities`
--

LOCK TABLES `part_compatibilities` WRITE;
/*!40000 ALTER TABLE `part_compatibilities` DISABLE KEYS */;
/*!40000 ALTER TABLE `part_compatibilities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parts`
--

DROP TABLE IF EXISTS `parts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `part_category_id` bigint unsigned NOT NULL,
  `category_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subcategory_id` bigint unsigned DEFAULT NULL,
  `subcategory_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `compatible_equipment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `model_type` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oem_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hsn_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gst_rate` decimal(5,2) DEFAULT '0.00',
  `condition_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OEM_NEW',
  `unit` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PCS',
  `selling_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `purchase_price` decimal(12,2) DEFAULT NULL,
  `vendor_id` bigint unsigned DEFAULT NULL,
  `part_source` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OUR_STOCK',
  `stock_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IN_STOCK',
  `warranty_details` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `storage_location` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `primary_photo_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `images` json DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `manually_disabled` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `parts_brand_part_number_unique` (`brand`,`part_number`),
  KEY `parts_part_category_id_foreign` (`part_category_id`),
  KEY `parts_brand_index` (`brand`),
  KEY `parts_part_number_index` (`part_number`),
  KEY `parts_oem_number_index` (`oem_number`),
  KEY `parts_condition_type_index` (`condition_type`),
  KEY `parts_is_active_index` (`is_active`),
  KEY `parts_vendor_id_foreign` (`vendor_id`),
  KEY `parts_category_name_index` (`category_name`),
  KEY `parts_compatible_equipment_index` (`compatible_equipment`),
  KEY `parts_subcategory_id_foreign` (`subcategory_id`),
  KEY `parts_subcategory_name_index` (`subcategory_name`),
  KEY `parts_part_source_index` (`part_source`),
  KEY `parts_stock_status_index` (`stock_status`),
  CONSTRAINT `parts_part_category_id_foreign` FOREIGN KEY (`part_category_id`) REFERENCES `part_categories` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `parts_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `part_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts`
--

LOCK TABLES `parts` WRITE;
/*!40000 ALTER TABLE `parts` DISABLE KEYS */;
INSERT INTO `parts` VALUES (17,75,'AC Parts',76,'Condenser','Copper Condenser Coil','Generic','AC-CON-001','Split AC',NULL,NULL,NULL,1.00,'NEW','Nos',4000.00,3000.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,NULL,'sphere-parts/19e6ea8b-1bf5-4699-be01-631bc6780a86.jpg','[{\"id\": \"52b30e63-266f-47b4-8a49-c97b6184d590\", \"file_path\": \"sphere-parts/19e6ea8b-1bf5-4699-be01-631bc6780a86.jpg\", \"file_size\": 107760, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"KYU8G6RrxOxDqmx6UfZFp8OXPqWoegzrUGlnk3RnOIUH_1Saim2ZoxnQ9ilqujYFUmHkTrpU9E_Os3x7U8UrTlYJ67y4oucOaRH9UnfmQUKwXyJtR0xpCdngNmsMB_EaN_oyJwzW0UmB_zdSlcmsh9\"}]',1,0,'2026-12-26 06:19:38','2026-12-26 06:19:38',NULL),(18,75,'AC Parts',77,'Evaporator','Indoor Evaporator Coil','Generic','AC-EVA-001','1.5 Ton Split AC',NULL,NULL,NULL,1.00,'NEW','Nos',3500.00,2500.00,15,'SUPPLIER_STOCK','IN_STOCK',NULL,NULL,NULL,'sphere-parts/8c6fe2a6-91fe-47dd-8119-fd5cd4cc8133.jpg','[{\"id\": \"84998b92-9bbd-4d10-9922-73e39c3493ed\", \"file_path\": \"sphere-parts/8c6fe2a6-91fe-47dd-8119-fd5cd4cc8133.jpg\", \"file_size\": 107760, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"KYU8G6RrxOxDqmx6UfZFp8OXPqWoegzrUGlnk3RnOIUH_1Saim2ZoxnQ9ilqujYFUmHkTrpU9E_Os3x7U8UrTlYJ67y4oucOaRH9UnfmQUKwXyJtR0xpCdngNmsMB_EaN_oyJwzW0UmB_zdSlcmsh9\"}]',1,0,'2026-12-26 06:23:29','2026-12-26 06:23:29',NULL),(19,78,'Washing Machine',79,'Washing Machine Spare Parts','Drain Pump','Universal','WM-DP-001','Front Load Washing Machine',NULL,NULL,NULL,18.00,'NEW','Piece',1200.00,850.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Water drain pump assembly for washing machine.','sphere-parts/02926207-488c-4134-b35e-7b8c9ed66d68.jpg','[{\"id\": \"bc7ac471-e3ad-488a-a815-0cb1bc7ba95f\", \"file_path\": \"sphere-parts/02926207-488c-4134-b35e-7b8c9ed66d68.jpg\", \"file_size\": 48896, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"Drain Pump.jpg\"}]',1,0,'2026-12-26 07:01:12','2026-12-26 07:33:40',NULL),(20,78,'Washing Machine',79,'Washing Machine Spare Parts','Inlet Water Valve','Universal','WM-IWV-002','Top Load / Front Load Washing Machine',NULL,NULL,NULL,18.00,'NEW','Piece',650.00,420.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Solenoid inlet valve controlling water supply.','sphere-parts/353cd96d-2287-44a1-b3b2-3fe170561876.jpg','[{\"id\": \"1c7d6049-0db0-4867-992d-095464486604\", \"file_path\": \"sphere-parts/353cd96d-2287-44a1-b3b2-3fe170561876.jpg\", \"file_size\": 19227, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"Inlet Water Valve.jpg\"}]',1,0,'2026-12-26 07:01:13','2026-12-26 07:33:40',NULL),(21,78,'Washing Machine',79,'Washing Machine Spare Parts','Door Lock Switch','Universal','WM-DLS-003','Front Load Washing Machine',NULL,NULL,NULL,18.00,'NEW','Piece',780.00,510.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Door interlock safety lock switch assembly.','sphere-parts/55831e3c-491d-4665-9f94-085824a1ac2a.jpg','[{\"id\": \"956757ef-953d-439e-ab86-9cda8c737c16\", \"file_path\": \"sphere-parts/55831e3c-491d-4665-9f94-085824a1ac2a.jpg\", \"file_size\": 20161, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"Door Lock Switch.jpg\"}]',1,0,'2026-12-26 07:01:13','2026-12-26 07:33:40',NULL),(22,78,'Washing Machine',79,'Washing Machine Spare Parts','Drive Belt','Universal','WM-DB-004','Top Load / Front Load Washing Machine',NULL,NULL,NULL,18.00,'NEW','Piece',550.00,350.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Drive belt for drum and motor transmission.','sphere-parts/430f6f8c-c73b-4241-99b8-28adf6c02c6b.jpg','[{\"id\": \"b4387af2-aaf6-4947-910e-9ffb4d1bb691\", \"file_path\": \"sphere-parts/430f6f8c-c73b-4241-99b8-28adf6c02c6b.jpg\", \"file_size\": 15315, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"Drive Belt.jpg\"}]',1,0,'2026-12-26 07:01:13','2026-12-26 07:33:40',NULL),(23,78,'Washing Machine',79,'Washing Machine Spare Parts','Suspension Rod Set','Universal','WM-SR-005','Top Load Washing Machine',NULL,NULL,NULL,18.00,'NEW','Set',1450.00,1050.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Suspension rod set to support and stabilize the wash tub.','sphere-parts/b81c3aba-7466-4557-9cbe-11ae3d6629d3.jpg','[{\"id\": \"bd05089e-d117-4b6a-82e8-b36faa1af9f2\", \"file_path\": \"sphere-parts/b81c3aba-7466-4557-9cbe-11ae3d6629d3.jpg\", \"file_size\": 59519, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"Suspension Rod Set.jpg\"}]',1,0,'2026-12-26 07:01:13','2026-12-26 07:33:40',NULL);
/*!40000 ALTER TABLE `parts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parts_request_items`
--

DROP TABLE IF EXISTS `parts_request_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parts_request_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `parts_request_id` bigint unsigned NOT NULL,
  `part_category_id` bigint unsigned DEFAULT NULL,
  `equipment_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subcategory_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `model_type` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `matched_part_id` bigint unsigned DEFAULT NULL,
  `is_manual_part` tinyint(1) NOT NULL DEFAULT '0',
  `part_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `required_quantity` int unsigned NOT NULL DEFAULT '1',
  `expected_budget` decimal(12,2) DEFAULT NULL,
  `condition_preference` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ANY',
  `description` text COLLATE utf8mb4_unicode_ci,
  `photos` json DEFAULT NULL,
  `compatibility_verified` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `parts_request_items_parts_request_id_foreign` (`parts_request_id`),
  KEY `parts_request_items_part_category_id_foreign` (`part_category_id`),
  KEY `parts_request_items_matched_part_id_foreign` (`matched_part_id`),
  KEY `parts_request_items_part_number_index` (`part_number`),
  CONSTRAINT `parts_request_items_matched_part_id_foreign` FOREIGN KEY (`matched_part_id`) REFERENCES `parts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_request_items_part_category_id_foreign` FOREIGN KEY (`part_category_id`) REFERENCES `part_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_request_items_parts_request_id_foreign` FOREIGN KEY (`parts_request_id`) REFERENCES `parts_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_request_items`
--

LOCK TABLES `parts_request_items` WRITE;
/*!40000 ALTER TABLE `parts_request_items` DISABLE KEYS */;
INSERT INTO `parts_request_items` VALUES (17,14,NULL,'Multiple AC models','AC Parts','Controls','Multiple AC models',NULL,1,'Universal AC Remote','Generic','AC-REM-001',1,NULL,'ANY',NULL,'[{\"id\": \"210ba70f-a869-4d27-a8d9-17c529c44664\", \"file_path\": \"requests/14/078cc163-f2b0-40f6-9e11-7a6c47da1415.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"KYU8G6RrxOxDqmx6UfZFp8OXPqWoegzrUGlnk3RnOIUH_1Saim2ZoxnQ9ilqujYFUmHkTrpU9E_Os3x7U8UrTlYJ67y4oucOaRH9UnfmQUKwXyJtR0xpCdngNmsMB_EaN_oyJwzW0UmB_zdSlcmsh9\"}]',0,'2026-12-26 06:29:39','2026-12-26 06:29:44'),(18,15,NULL,'1.5 Ton Split AC','AC Parts','Evaporator','1.5 Ton Split AC',18,0,'Indoor Evaporator Coil','Generic','AC-EVA-001',1,NULL,'ANY',NULL,'[{\"id\": \"0ab6ffe0-9acd-428e-b4ad-c6921b422b33\", \"file_path\": \"requests/15/e7c4774c-57d8-4b32-9296-d9da1a8646c7.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"JU3DA-uQgx1zsmX4OTG5YJJhd52jDNaX1E7E95i9Xt1IEJBMmMvEcl2nfMaqFpLjd0IDsy5KomaKlOrz5DjuKsh-OUVrmwFS3EYu0Tu6lT2JWGg9P_eQxiYg-bpBBFXS7-Gx9C_cYCjumxiMU6jq8H\"}]',0,'2026-12-26 06:31:34','2026-12-26 06:31:39'),(19,16,NULL,'Split AC','AC Parts','Condenser','Split AC',17,0,'Copper Condenser Coil','Generic','AC-CON-001',1,NULL,'ANY',NULL,'[{\"id\": \"218d44c3-fcdc-4da2-b36b-a88c541fabd4\", \"file_path\": \"requests/16/33329be0-8852-44e1-b97e-41a54937ccc3.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"JU3DA-uQgx1zsmX4OTG5YJJhd52jDNaX1E7E95i9Xt1IEJBMmMvEcl2nfMaqFpLjd0IDsy5KomaKlOrz5DjuKsh-OUVrmwFS3EYu0Tu6lT2JWGg9P_eQxiYg-bpBBFXS7-Gx9C_cYCjumxiMU6jq8H\"}]',0,'2026-12-26 06:41:15','2026-12-26 06:41:22');
/*!40000 ALTER TABLE `parts_request_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parts_requests`
--

DROP TABLE IF EXISTS `parts_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parts_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `equipment_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subcategory_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `model_type` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vehicle_brand_id` bigint unsigned DEFAULT NULL,
  `vehicle_model_id` bigint unsigned DEFAULT NULL,
  `vehicle_variant_id` bigint unsigned DEFAULT NULL,
  `vehicle_brand_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vehicle_model_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `manufacturing_year` smallint unsigned DEFAULT NULL,
  `variant_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `engine_number` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chassis_number` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `urgency` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NORMAL',
  `expected_budget` decimal(12,2) DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `delivery_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SUBMITTED',
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `assigned_to` bigint unsigned DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `parts_requests_request_number_unique` (`request_number`),
  KEY `parts_requests_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `parts_requests_vehicle_brand_id_foreign` (`vehicle_brand_id`),
  KEY `parts_requests_vehicle_model_id_foreign` (`vehicle_model_id`),
  KEY `parts_requests_vehicle_variant_id_foreign` (`vehicle_variant_id`),
  KEY `parts_requests_assigned_to_foreign` (`assigned_to`),
  KEY `parts_requests_urgency_index` (`urgency`),
  KEY `parts_requests_status_index` (`status`),
  KEY `parts_requests_equipment_name_index` (`equipment_name`),
  KEY `parts_requests_category_name_index` (`category_name`),
  CONSTRAINT `parts_requests_assigned_to_foreign` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `parts_requests_vehicle_brand_id_foreign` FOREIGN KEY (`vehicle_brand_id`) REFERENCES `vehicle_brands` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_vehicle_model_id_foreign` FOREIGN KEY (`vehicle_model_id`) REFERENCES `vehicle_models` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_vehicle_variant_id_foreign` FOREIGN KEY (`vehicle_variant_id`) REFERENCES `vehicle_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_requests`
--

LOCK TABLES `parts_requests` WRITE;
/*!40000 ALTER TABLE `parts_requests` DISABLE KEYS */;
INSERT INTO `parts_requests` VALUES (14,'PR-20261226-3KUM7',21,'Multiple AC models','AC Parts','Controls','Generic','Multiple AC models',NULL,NULL,NULL,'Generic','Multiple AC models',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966','Ganthimathi Murugan','9080280818','ACCEPTED',NULL,NULL,NULL,'2026-12-26 06:29:39','2026-12-26 06:37:04',NULL),(15,'PR-20261226-OQU6N',21,'1.5 Ton Split AC','AC Parts','Evaporator','Generic','1.5 Ton Split AC',NULL,NULL,NULL,'Generic','1.5 Ton Split AC',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966','Ganthimathi Murugan','9080280818','ACCEPTED',NULL,NULL,NULL,'2026-12-26 06:31:34','2026-12-26 06:33:08',NULL),(16,'PR-20261226-ILL8A',21,'Split AC','AC Parts','Condenser','Generic','Split AC',NULL,NULL,NULL,'Generic','Split AC',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 678966','Ganthimathi Murugan','9080280818','QUOTED',NULL,NULL,NULL,'2026-12-26 06:41:15','2026-12-26 06:41:37',NULL);
/*!40000 ALTER TABLE `parts_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_verifications`
--

DROP TABLE IF EXISTS `payment_verifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_verifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `payment_id` bigint unsigned NOT NULL,
  `from_status` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `to_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bank_statement_reference` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `verified_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payment_verifications_payment_id_foreign` (`payment_id`),
  KEY `payment_verifications_verified_by_foreign` (`verified_by`),
  KEY `payment_verifications_to_status_index` (`to_status`),
  CONSTRAINT `payment_verifications_payment_id_foreign` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payment_verifications_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_verifications`
--

LOCK TABLES `payment_verifications` WRITE;
/*!40000 ALTER TABLE `payment_verifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_verifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `payment_method` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_reference` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_date` date NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `screenshot_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SUBMITTED',
  `technician_notes` text COLLATE utf8mb4_unicode_ci,
  `admin_remarks` text COLLATE utf8mb4_unicode_ci,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payments_method_ref_unique` (`payment_method`,`transaction_reference`),
  KEY `payments_order_id_foreign` (`order_id`),
  KEY `payments_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `payments_verified_by_foreign` (`verified_by`),
  KEY `payments_transaction_reference_index` (`transaction_reference`),
  KEY `payments_status_index` (`status`),
  CONSTRAINT `payments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `payments_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `payments_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (75,'App\\Models\\User',24,'partsphere-web','598af506da3fc51125f1835b635142f39334e39a79541ece4c96c5d8aade7b7f','[\"technician:*\"]','2026-12-26 08:35:01',NULL,'2026-12-26 06:27:52','2026-12-26 08:35:01'),(76,'App\\Models\\User',1,'partsphere-web','daf0a6c389f33666c500f93d66ee30c86f4904f730f0508eff994f88a5a4b064','[\"admin:*\"]','2026-12-27 23:28:28',NULL,'2026-12-27 23:25:16','2026-12-27 23:28:28');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_order_items`
--

DROP TABLE IF EXISTS `purchase_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_order_id` bigint unsigned NOT NULL,
  `part_id` bigint unsigned NOT NULL,
  `ordered_quantity` int unsigned NOT NULL,
  `received_quantity` int unsigned NOT NULL DEFAULT '0',
  `accepted_quantity` int unsigned NOT NULL DEFAULT '0',
  `negotiated_unit_price` decimal(12,2) NOT NULL,
  `gst_rate` decimal(5,2) NOT NULL DEFAULT '18.00',
  `line_total` decimal(12,2) NOT NULL,
  `inspection_notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_order_items_purchase_order_id_foreign` (`purchase_order_id`),
  KEY `purchase_order_items_part_id_foreign` (`part_id`),
  CONSTRAINT `purchase_order_items_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `purchase_order_items_purchase_order_id_foreign` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_order_items`
--

LOCK TABLES `purchase_order_items` WRITE;
/*!40000 ALTER TABLE `purchase_order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `purchase_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_orders`
--

DROP TABLE IF EXISTS `purchase_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `po_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vendor_id` bigint unsigned NOT NULL,
  `parts_request_id` bigint unsigned DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gst_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DRAFT',
  `receipt_file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ordered_date` date DEFAULT NULL,
  `vendor_contacted_at` timestamp NULL DEFAULT NULL,
  `received_date` date DEFAULT NULL,
  `inspection_notes` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_by` bigint unsigned DEFAULT NULL,
  `inspected_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchase_orders_po_number_unique` (`po_number`),
  KEY `purchase_orders_vendor_id_foreign` (`vendor_id`),
  KEY `purchase_orders_parts_request_id_foreign` (`parts_request_id`),
  KEY `purchase_orders_created_by_foreign` (`created_by`),
  KEY `purchase_orders_inspected_by_foreign` (`inspected_by`),
  KEY `purchase_orders_status_index` (`status`),
  CONSTRAINT `purchase_orders_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_orders_inspected_by_foreign` FOREIGN KEY (`inspected_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_orders_parts_request_id_foreign` FOREIGN KEY (`parts_request_id`) REFERENCES `parts_requests` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_orders_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_orders`
--

LOCK TABLES `purchase_orders` WRITE;
/*!40000 ALTER TABLE `purchase_orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `purchase_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation_items`
--

DROP TABLE IF EXISTS `quotation_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quotation_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `quotation_id` bigint unsigned NOT NULL,
  `parts_request_item_id` bigint unsigned DEFAULT NULL,
  `part_id` bigint unsigned DEFAULT NULL,
  `part_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `compatibility_details` text COLLATE utf8mb4_unicode_ci,
  `actual_part_photos` json DEFAULT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `unit_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gst_rate` decimal(5,2) NOT NULL DEFAULT '18.00',
  `gst_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `line_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `source_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'WAREHOUSE',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quotation_items_quotation_id_foreign` (`quotation_id`),
  KEY `quotation_items_parts_request_item_id_foreign` (`parts_request_item_id`),
  KEY `quotation_items_part_id_foreign` (`part_id`),
  CONSTRAINT `quotation_items_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_items_parts_request_item_id_foreign` FOREIGN KEY (`parts_request_item_id`) REFERENCES `parts_request_items` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotation_items_quotation_id_foreign` FOREIGN KEY (`quotation_id`) REFERENCES `quotations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES (14,13,18,18,'Indoor Evaporator Coil','Generic','AC-EVA-001',NULL,NULL,1,3500.00,1.00,35.00,3535.00,'WAREHOUSE','2026-12-26 06:32:54','2026-12-26 06:32:54'),(15,14,17,NULL,'Universal AC Remote','Generic','AC-REM-001',NULL,NULL,1,3000.00,0.00,0.00,3000.00,'WAREHOUSE','2026-12-26 06:36:38','2026-12-26 06:36:38'),(16,15,19,17,'Copper Condenser Coil','Generic','AC-CON-001',NULL,NULL,1,4000.00,1.00,40.00,4040.00,'WAREHOUSE','2026-12-26 06:41:37','2026-12-26 06:41:37');
/*!40000 ALTER TABLE `quotation_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotations`
--

DROP TABLE IF EXISTS `quotations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quotations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `quotation_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `parts_request_id` bigint unsigned NOT NULL,
  `technician_profile_id` bigint unsigned NOT NULL,
  `revision_number` smallint unsigned NOT NULL DEFAULT '1',
  `parent_quotation_id` bigint unsigned DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gst_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `courier_charges` decimal(12,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `grand_total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `valid_until` date DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DRAFT',
  `terms_and_conditions` text COLLATE utf8mb4_unicode_ci,
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `technician_response_notes` text COLLATE utf8mb4_unicode_ci,
  `sent_at` timestamp NULL DEFAULT NULL,
  `responded_at` timestamp NULL DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `quotations_quotation_number_unique` (`quotation_number`),
  KEY `quotations_parts_request_id_foreign` (`parts_request_id`),
  KEY `quotations_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `quotations_parent_quotation_id_foreign` (`parent_quotation_id`),
  KEY `quotations_created_by_foreign` (`created_by`),
  KEY `quotations_valid_until_index` (`valid_until`),
  KEY `quotations_status_index` (`status`),
  CONSTRAINT `quotations_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotations_parent_quotation_id_foreign` FOREIGN KEY (`parent_quotation_id`) REFERENCES `quotations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `quotations_parts_request_id_foreign` FOREIGN KEY (`parts_request_id`) REFERENCES `parts_requests` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `quotations_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES (13,'QT-20261226-R1-AEAT',15,21,1,NULL,3500.00,35.00,0.00,0.00,3535.00,'2027-01-02','ACCEPTED',NULL,NULL,NULL,'2026-12-26 06:32:54','2026-12-26 06:33:08',1,'2026-12-26 06:32:54','2026-12-26 06:33:08',NULL),(14,'QT-20261226-R1-O1SE',14,21,1,NULL,3000.00,0.00,0.00,0.00,3000.00,'2027-01-02','ACCEPTED',NULL,NULL,NULL,'2026-12-26 06:36:38','2026-12-26 06:37:04',1,'2026-12-26 06:36:38','2026-12-26 06:37:04',NULL),(15,'QT-20261226-R1-DYPY',16,21,1,NULL,4000.00,40.00,0.00,0.00,4040.00,'2027-01-02','SENT',NULL,NULL,NULL,'2026-12-26 06:41:37',NULL,1,'2026-12-26 06:41:37','2026-12-26 06:41:37',NULL);
/*!40000 ALTER TABLE `quotations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `group` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'string',
  `label` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_public` tinyint(1) NOT NULL DEFAULT '0',
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_key_unique` (`key`),
  KEY `settings_updated_by_foreign` (`updated_by`),
  KEY `settings_group_index` (`group`),
  CONSTRAINT `settings_updated_by_foreign` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'company_name','company','PARTSPHERE','string','Company Name','Displayed on quotations, proforma invoices, and final tax invoices.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(2,'company_tagline','company','Verified Parts. Trusted Supply.','string','Company Tagline','Brand tagline used across documents.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(3,'company_gstin','company','','string','Company GSTIN','15-character Goods and Services Tax Identification Number.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(4,'company_address','company','','string','Registered Office Address','Legal billing address shown on invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(5,'default_gst_rate','tax_invoicing','18','decimal','Default GST Rate (%)','Fallback GST percentage for spare parts.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(6,'proforma_invoice_prefix','tax_invoicing','PS-PI-','string','Proforma Invoice Prefix','Unique prefix for pre-payment proforma invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(7,'final_invoice_prefix','tax_invoicing','PS-INV-','string','Final Invoice Prefix','Unique prefix for post-payment final tax invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(8,'quotation_validity_days','operations','7','integer','Quotation Validity (Days)','Default number of days a quotation remains valid.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(9,'payment_upi_enabled','offline_payments','true','boolean','Allow UPI Offline Payments','Requires manual Super Admin verification against actual bank/UPI statement.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(10,'payment_bank_transfer_enabled','offline_payments','true','boolean','Allow Bank Transfer (NEFT/RTGS/IMPS)','Requires manual Super Admin transaction verification.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(11,'payment_cash_enabled','offline_payments','false','boolean','Allow Cash Payments','Optional offline payment method controlled strictly by Super Admin.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(12,'theme_primary_color','appearance','#102A35','string','Primary Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-26 03:26:24'),(13,'theme_accent_color','appearance','#147D72','string','Accent Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-26 03:26:24');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shipments`
--

DROP TABLE IF EXISTS `shipments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shipments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `courier_company` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tracking_number` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dispatch_date` date DEFAULT NULL,
  `estimated_delivery_date` date DEFAULT NULL,
  `actual_delivery_date` date DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PREPARING',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `dispatched_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `shipments_order_id_foreign` (`order_id`),
  KEY `shipments_dispatched_by_foreign` (`dispatched_by`),
  KEY `shipments_tracking_number_index` (`tracking_number`),
  KEY `shipments_status_index` (`status`),
  CONSTRAINT `shipments_dispatched_by_foreign` FOREIGN KEY (`dispatched_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `shipments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipments`
--

LOCK TABLES `shipments` WRITE;
/*!40000 ALTER TABLE `shipments` DISABLE KEYS */;
INSERT INTO `shipments` VALUES (8,16,NULL,NULL,'2026-12-26',NULL,'2026-12-26','DELIVERED',NULL,1,'2026-12-26 06:34:00','2026-12-26 06:34:54');
/*!40000 ALTER TABLE `shipments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `inventory_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `part_id` bigint unsigned NOT NULL,
  `vendor_id` bigint unsigned DEFAULT NULL,
  `movement_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity_change` int NOT NULL,
  `quantity_before` int NOT NULL,
  `quantity_after` int NOT NULL,
  `reference_type` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_id` bigint unsigned DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `acted_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `stock_movements_part_id_foreign` (`part_id`),
  KEY `stock_movements_vendor_id_foreign` (`vendor_id`),
  KEY `stock_movements_acted_by_foreign` (`acted_by`),
  KEY `stock_movements_reference_type_reference_id_index` (`reference_type`,`reference_id`),
  KEY `stock_movements_inventory_type_index` (`inventory_type`),
  KEY `stock_movements_movement_type_index` (`movement_type`),
  CONSTRAINT `stock_movements_acted_by_foreign` FOREIGN KEY (`acted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `stock_movements_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `stock_movements_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (30,'SUPER_ADMIN_WAREHOUSE_STOCK',17,NULL,'ADJUSTMENT_IN',30,0,30,NULL,NULL,'Initial stock entered while creating part.',1,'2026-12-26 06:19:38','2026-12-26 06:19:38'),(31,'VENDOR_AVAILABLE_STOCK',18,15,'ADJUSTMENT_IN',29,0,29,NULL,NULL,'Initial supplier stock added while creating part.',1,'2026-12-26 06:23:29','2026-12-26 06:23:29'),(32,'VENDOR_AVAILABLE_STOCK',18,15,'ORDER_CONFIRMATION',-1,29,28,'Order',16,'Order ORD-20261226-LL8WJ confirmed — reduced supplier stock.',24,'2026-12-26 06:33:08','2026-12-26 06:33:08'),(33,'SUPER_ADMIN_WAREHOUSE_STOCK',19,NULL,'ADJUSTMENT_IN',20,0,20,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(34,'SUPER_ADMIN_WAREHOUSE_STOCK',20,NULL,'ADJUSTMENT_IN',15,0,15,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(35,'SUPER_ADMIN_WAREHOUSE_STOCK',21,NULL,'ADJUSTMENT_IN',12,0,12,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(36,'SUPER_ADMIN_WAREHOUSE_STOCK',22,NULL,'ADJUSTMENT_IN',25,0,25,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(37,'SUPER_ADMIN_WAREHOUSE_STOCK',23,NULL,'ADJUSTMENT_IN',8,0,8,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-26 07:01:13','2026-12-26 07:01:13');
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `technician_documents`
--

DROP TABLE IF EXISTS `technician_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `technician_documents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `technician_profile_id` bigint unsigned NOT NULL,
  `document_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `disk` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'private',
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL,
  `sha256_hash` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `capture_source` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UPLOAD',
  `metadata` json DEFAULT NULL,
  `review_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `review_notes` text COLLATE utf8mb4_unicode_ci,
  `reviewed_by` bigint unsigned DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technician_documents_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `technician_documents_reviewed_by_foreign` (`reviewed_by`),
  KEY `technician_documents_document_type_index` (`document_type`),
  KEY `technician_documents_review_status_index` (`review_status`),
  CONSTRAINT `technician_documents_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `technician_documents_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_documents`
--

LOCK TABLES `technician_documents` WRITE;
/*!40000 ALTER TABLE `technician_documents` DISABLE KEYS */;
INSERT INTO `technician_documents` VALUES (39,21,'LIVE_SELFIE','private','technicians/21/f86e0c82-0e1e-4c11-b292-cb97c8c951a1.jpg','live_selfie-1798286165296.jpg','image/jpeg',153027,'5bebb8a2d37c81549435c7e4eddd30e5b11b44430753ed56b11afbe145fddcd9','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 06:27:05','2026-12-26 06:26:05','2026-12-26 06:27:05'),(40,21,'WORKSHOP_FRONT','private','technicians/21/7a3ccdd5-c25a-4d2b-a59e-79b6eeaf21ef.jpg','download_43_.jpg','image/jpeg',84852,'365f5d6baefb7eba3de752f88fe4de441e90b07bed8f804f832a1f4ff6f5de13','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 06:27:05','2026-12-26 06:26:13','2026-12-26 06:27:05'),(41,21,'VISITING_CARD','private','technicians/21/523f73df-d497-4539-a67b-8d028c83cceb.jpg','JU3DA-uQgx1zsmX4OTG5YJJhd52jDNaX1E7E95i9Xt1IEJBMmMvEcl2nfMaqFpLjd0IDsy5KomaKlOrz5DjuKsh-OUVrmwFS3EYu0Tu6lT2JWGg9P_eQxiYg-bpBBFXS7-Gx9C_cYCjumxiMU6jq8H','image/jpeg',114892,'94e245ef9fea058f638f94f75eb875427a156377ba9a15facf25eea3143f20cc','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 06:27:05','2026-12-26 06:26:17','2026-12-26 06:27:05'),(42,21,'IDENTITY_PROOF','private','technicians/21/0649b7c7-78aa-43c5-8012-f31fe1ae93eb.jpg','KYU8G6RrxOxDqmx6UfZFp8OXPqWoegzrUGlnk3RnOIUH_1Saim2ZoxnQ9ilqujYFUmHkTrpU9E_Os3x7U8UrTlYJ67y4oucOaRH9UnfmQUKwXyJtR0xpCdngNmsMB_EaN_oyJwzW0UmB_zdSlcmsh9','image/jpeg',107760,'e4462bfb48eb25c2c038bd1a418bd0aa1109bae0e81c4d946106556a3d02fa1f','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 06:27:05','2026-12-26 06:26:21','2026-12-26 06:27:05');
/*!40000 ALTER TABLE `technician_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `technician_profiles`
--

DROP TABLE IF EXISTS `technician_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `technician_profiles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `workshop_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `workshop_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `state` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pincode` varchar(12) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `selected_address` text COLLATE utf8mb4_unicode_ci,
  `years_of_experience` smallint unsigned NOT NULL DEFAULT '0',
  `business_details` text COLLATE utf8mb4_unicode_ci,
  `gstin` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verification_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `submitted_at` timestamp NULL DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `technician_profiles_user_id_unique` (`user_id`),
  KEY `technician_profiles_verified_by_foreign` (`verified_by`),
  KEY `technician_profiles_city_index` (`city`),
  KEY `technician_profiles_district_index` (`district`),
  KEY `technician_profiles_state_index` (`state`),
  KEY `technician_profiles_pincode_index` (`pincode`),
  KEY `technician_profiles_verification_status_index` (`verification_status`),
  CONSTRAINT `technician_profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `technician_profiles_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_profiles`
--

LOCK TABLES `technician_profiles` WRITE;
/*!40000 ALTER TABLE `technician_profiles` DISABLE KEYS */;
INSERT INTO `technician_profiles` VALUES (21,24,'Sri Murugan Sphere Parts','No. 25, Main Road, Surandai, Tamil Nadu','Surandai','Tenkasi','Tamil Nadu','678966',8.9766220,77.4207040,'Sivagurunatha Puram, Surandai, Veerakeralamputhur, Tenkasi, Tamil Nadu, 627859, India',7,NULL,NULL,'VERIFIED',NULL,NULL,'2026-12-26 06:26:24','2026-12-26 06:27:05',1,'2026-12-26 06:25:48','2026-12-26 06:27:05',NULL);
/*!40000 ALTER TABLE `technician_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `technician_verifications`
--

DROP TABLE IF EXISTS `technician_verifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `technician_verifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `technician_profile_id` bigint unsigned NOT NULL,
  `from_status` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `to_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `acted_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technician_verifications_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `technician_verifications_acted_by_foreign` (`acted_by`),
  KEY `technician_verifications_to_status_index` (`to_status`),
  CONSTRAINT `technician_verifications_acted_by_foreign` FOREIGN KEY (`acted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `technician_verifications_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_verifications`
--

LOCK TABLES `technician_verifications` WRITE;
/*!40000 ALTER TABLE `technician_verifications` DISABLE KEYS */;
INSERT INTO `technician_verifications` VALUES (34,21,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',24,'2026-12-26 06:25:48','2026-12-26 06:25:48'),(35,21,'PENDING','PENDING','Technician completed all 4 registration steps and submitted for Super Admin approval.',24,'2026-12-26 06:26:24','2026-12-26 06:26:24'),(36,21,'PENDING','VERIFIED','Status updated to VERIFIED.',1,'2026-12-26 06:27:05','2026-12-26 06:27:05');
/*!40000 ALTER TABLE `technician_verifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mobile` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TECHNICIAN',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `mobile_verified_at` timestamp NULL DEFAULT NULL,
  `mobile_verification_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DEFERRED',
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `last_seen_at` timestamp NULL DEFAULT NULL,
  `profile_photo_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `must_change_password` tinyint(1) NOT NULL DEFAULT '0',
  `password_changed_at` timestamp NULL DEFAULT NULL,
  `activation_token_hash` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activation_token_expires_at` timestamp NULL DEFAULT NULL,
  `activated_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_mobile_unique` (`mobile`),
  KEY `users_role_index` (`role`),
  KEY `users_is_active_index` (`is_active`),
  KEY `users_mobile_verification_status_index` (`mobile_verification_status`),
  KEY `users_activation_token_hash_index` (`activation_token_hash`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'PARTSPHERE Administrator','subisha2002.m@gmail.com','+91 9999999999','SUPER_ADMIN',1,'2026-12-23 05:17:36','2026-12-23 05:17:36','VERIFIED','$2y$12$cw9Bm2rtsxICgUhXEqPWPOLIbPRtkCebrV0G4zZhKcDp9SIOQImlO',NULL,'2026-12-27 23:25:16','2026-12-27 23:28:28','avatars/1/fb6e45a3-fe35-4b4d-aac1-baf5e8734462.png',0,'2026-12-23 05:48:57',NULL,NULL,NULL,'2026-12-23 04:50:44','2026-12-27 23:28:28',NULL),(24,'Ganthimathi Murugan','ganthimurugan1977@gmail.com','9080280818','TECHNICIAN',1,NULL,'2026-12-26 06:24:29','VERIFIED','$2y$12$2Mg2rLWBi576rQYRvSV03.cN2OxH/cLUpfXaMfBr5QURUDR.EqwvK',NULL,'2026-12-26 06:27:52','2026-12-26 07:30:10',NULL,0,NULL,NULL,NULL,NULL,'2026-12-26 06:25:48','2026-12-26 07:30:10',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicle_brands`
--

DROP TABLE IF EXISTS `vehicle_brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicle_brands` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(140) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vehicle_brands_name_unique` (`name`),
  UNIQUE KEY `vehicle_brands_slug_unique` (`slug`),
  KEY `vehicle_brands_is_active_index` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicle_brands`
--

LOCK TABLES `vehicle_brands` WRITE;
/*!40000 ALTER TABLE `vehicle_brands` DISABLE KEYS */;
/*!40000 ALTER TABLE `vehicle_brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicle_models`
--

DROP TABLE IF EXISTS `vehicle_models`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicle_models` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vehicle_brand_id` bigint unsigned NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_type` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vehicle_models_vehicle_brand_id_name_unique` (`vehicle_brand_id`,`name`),
  KEY `vehicle_models_is_active_index` (`is_active`),
  CONSTRAINT `vehicle_models_vehicle_brand_id_foreign` FOREIGN KEY (`vehicle_brand_id`) REFERENCES `vehicle_brands` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicle_models`
--

LOCK TABLES `vehicle_models` WRITE;
/*!40000 ALTER TABLE `vehicle_models` DISABLE KEYS */;
/*!40000 ALTER TABLE `vehicle_models` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicle_variants`
--

DROP TABLE IF EXISTS `vehicle_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicle_variants` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vehicle_model_id` bigint unsigned NOT NULL,
  `year_from` smallint unsigned NOT NULL,
  `year_to` smallint unsigned DEFAULT NULL,
  `variant_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fuel_type` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transmission` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `engine_code` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vehicle_variants_vehicle_model_id_foreign` (`vehicle_model_id`),
  KEY `vehicle_variants_year_from_index` (`year_from`),
  KEY `vehicle_variants_year_to_index` (`year_to`),
  KEY `vehicle_variants_is_active_index` (`is_active`),
  CONSTRAINT `vehicle_variants_vehicle_model_id_foreign` FOREIGN KEY (`vehicle_model_id`) REFERENCES `vehicle_models` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicle_variants`
--

LOCK TABLES `vehicle_variants` WRITE;
/*!40000 ALTER TABLE `vehicle_variants` DISABLE KEYS */;
/*!40000 ALTER TABLE `vehicle_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_documents`
--

DROP TABLE IF EXISTS `vendor_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_documents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vendor_id` bigint unsigned NOT NULL,
  `document_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `disk` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'private',
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL,
  `capture_source` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UPLOAD',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `uploaded_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vendor_documents_vendor_id_foreign` (`vendor_id`),
  KEY `vendor_documents_uploaded_by_foreign` (`uploaded_by`),
  KEY `vendor_documents_document_type_index` (`document_type`),
  CONSTRAINT `vendor_documents_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_documents_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_documents`
--

LOCK TABLES `vendor_documents` WRITE;
/*!40000 ALTER TABLE `vendor_documents` DISABLE KEYS */;
INSERT INTO `vendor_documents` VALUES (7,15,'IDENTITY_PROOF','private','vendors/15/dc10c91a-3465-4f70-8735-c09060c36a41.jpg','1115907613957636320.jpg','image/jpeg',34503,'UPLOAD',NULL,1,'2026-12-26 06:21:38','2026-12-26 06:21:38'),(8,15,'SHOP_PHOTO','private','vendors/15/955ab100-244f-4c6f-b759-4e2ce3ec5396.png','screencapture-localhost-5173-register-2026-12-26-14_45_09.png','image/png',673230,'UPLOAD',NULL,1,'2026-12-26 06:21:38','2026-12-26 06:21:38'),(9,15,'GST_CERTIFICATE','private','vendors/15/bb193495-563a-4829-b568-1b6078fea4b3.png','screencapture-mail-google-mail-u-0-2026-12-26-13_33_52.png','image/png',1390112,'UPLOAD',NULL,1,'2026-12-26 06:21:38','2026-12-26 06:21:38');
/*!40000 ALTER TABLE `vendor_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_payments`
--

DROP TABLE IF EXISTS `vendor_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_order_id` bigint unsigned NOT NULL,
  `vendor_id` bigint unsigned NOT NULL,
  `payment_method` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_reference` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_date` date NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `receipt_file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `recorded_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vendor_payments_purchase_order_id_foreign` (`purchase_order_id`),
  KEY `vendor_payments_vendor_id_foreign` (`vendor_id`),
  KEY `vendor_payments_recorded_by_foreign` (`recorded_by`),
  KEY `vendor_payments_transaction_reference_index` (`transaction_reference`),
  CONSTRAINT `vendor_payments_purchase_order_id_foreign` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `vendor_payments_recorded_by_foreign` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_payments_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_payments`
--

LOCK TABLES `vendor_payments` WRITE;
/*!40000 ALTER TABLE `vendor_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `vendor_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_stock`
--

DROP TABLE IF EXISTS `vendor_stock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_stock` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vendor_id` bigint unsigned NOT NULL,
  `part_id` bigint unsigned NOT NULL,
  `part_number` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `compatible_vehicle` text COLLATE utf8mb4_unicode_ci,
  `available_quantity` int unsigned NOT NULL DEFAULT '0',
  `purchase_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `last_verified_date` date DEFAULT NULL,
  `part_photos` json DEFAULT NULL,
  `stock_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'AVAILABLE',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vendor_stock_vendor_id_part_id_unique` (`vendor_id`,`part_id`),
  KEY `vendor_stock_part_id_foreign` (`part_id`),
  KEY `vendor_stock_updated_by_foreign` (`updated_by`),
  KEY `vendor_stock_part_number_index` (`part_number`),
  KEY `vendor_stock_last_verified_date_index` (`last_verified_date`),
  KEY `vendor_stock_stock_status_index` (`stock_status`),
  CONSTRAINT `vendor_stock_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `vendor_stock_updated_by_foreign` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_stock_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_stock`
--

LOCK TABLES `vendor_stock` WRITE;
/*!40000 ALTER TABLE `vendor_stock` DISABLE KEYS */;
INSERT INTO `vendor_stock` VALUES (6,15,18,'AC-EVA-001','Generic',NULL,28,2500.00,'2026-12-26',NULL,'AVAILABLE',NULL,24,'2026-12-26 06:23:29','2026-12-26 06:33:07',NULL);
/*!40000 ALTER TABLE `vendor_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_visits`
--

DROP TABLE IF EXISTS `vendor_visits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_visits` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vendor_id` bigint unsigned NOT NULL,
  `scheduled_date` date NOT NULL,
  `visited_date` date DEFAULT NULL,
  `identity_verified` tinyint(1) NOT NULL DEFAULT '0',
  `shop_existence_verified` tinyint(1) NOT NULL DEFAULT '0',
  `parts_inspected` tinyint(1) NOT NULL DEFAULT '0',
  `part_numbers_checked` tinyint(1) NOT NULL DEFAULT '0',
  `outcome` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SCHEDULED',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `conducted_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vendor_visits_vendor_id_foreign` (`vendor_id`),
  KEY `vendor_visits_conducted_by_foreign` (`conducted_by`),
  KEY `vendor_visits_outcome_index` (`outcome`),
  CONSTRAINT `vendor_visits_conducted_by_foreign` FOREIGN KEY (`conducted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendor_visits_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_visits`
--

LOCK TABLES `vendor_visits` WRITE;
/*!40000 ALTER TABLE `vendor_visits` DISABLE KEYS */;
/*!40000 ALTER TABLE `vendor_visits` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendors`
--

DROP TABLE IF EXISTS `vendors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendors` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `vendor_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shop_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alternate_mobile` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pincode` varchar(12) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `business_details` text COLLATE utf8mb4_unicode_ci,
  `business_type` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `products_supplied` text COLLATE utf8mb4_unicode_ci,
  `categories_supplied` text COLLATE utf8mb4_unicode_ci,
  `gstin` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IDENTIFIED',
  `application_source` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ADMIN',
  `physical_visit_date` date DEFAULT NULL,
  `admin_verification_notes` text COLLATE utf8mb4_unicode_ci,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` bigint unsigned DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vendors_vendor_code_unique` (`vendor_code`),
  KEY `vendors_verified_by_foreign` (`verified_by`),
  KEY `vendors_created_by_foreign` (`created_by`),
  KEY `vendors_shop_name_index` (`shop_name`),
  KEY `vendors_mobile_index` (`mobile`),
  KEY `vendors_city_index` (`city`),
  KEY `vendors_state_index` (`state`),
  KEY `vendors_gstin_index` (`gstin`),
  KEY `vendors_status_index` (`status`),
  KEY `vendors_application_source_index` (`application_source`),
  CONSTRAINT `vendors_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vendors_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (15,'SUP-2026-6YIEE','supp','supp','9898989090',NULL,'supp@gmail.com','north street. chennai','chennai',NULL,'Tamil Nadu','666666',NULL,NULL,NULL,NULL,NULL,'VERIFIED','ADMIN','2026-12-29',NULL,NULL,'2026-12-26 06:21:38',1,1,'2026-12-26 06:21:38','2026-12-26 06:21:38',NULL);
/*!40000 ALTER TABLE `vendors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `warehouse_stock`
--

DROP TABLE IF EXISTS `warehouse_stock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `warehouse_stock` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `part_id` bigint unsigned NOT NULL,
  `rack_location` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sku_batch` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity_on_hand` int unsigned NOT NULL DEFAULT '0',
  `quantity_reserved` int unsigned NOT NULL DEFAULT '0',
  `quantity_damaged` int unsigned NOT NULL DEFAULT '0',
  `average_cost_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `default_selling_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `condition_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'INSPECTED',
  `last_inspected_at` timestamp NULL DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `warehouse_stock_part_id_unique` (`part_id`),
  KEY `warehouse_stock_updated_by_foreign` (`updated_by`),
  KEY `warehouse_stock_condition_status_index` (`condition_status`),
  CONSTRAINT `warehouse_stock_part_id_foreign` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `warehouse_stock_updated_by_foreign` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warehouse_stock`
--

LOCK TABLES `warehouse_stock` WRITE;
/*!40000 ALTER TABLE `warehouse_stock` DISABLE KEYS */;
INSERT INTO `warehouse_stock` VALUES (8,17,NULL,NULL,30,0,0,3000.00,4000.00,'INSPECTED','2026-12-26 06:19:38',1,'2026-12-26 06:19:38','2026-12-26 06:19:38'),(9,19,NULL,NULL,20,0,0,850.00,1200.00,'INSPECTED','2026-12-26 07:01:13',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(10,20,NULL,NULL,15,0,0,420.00,650.00,'INSPECTED','2026-12-26 07:01:13',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(11,21,NULL,NULL,12,0,0,510.00,780.00,'INSPECTED','2026-12-26 07:01:13',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(12,22,NULL,NULL,25,0,0,350.00,550.00,'INSPECTED','2026-12-26 07:01:13',1,'2026-12-26 07:01:13','2026-12-26 07:01:13'),(13,23,NULL,NULL,8,0,0,1050.00,1450.00,'INSPECTED','2026-12-26 07:01:13',1,'2026-12-26 07:01:13','2026-12-26 07:01:13');
/*!40000 ALTER TABLE `warehouse_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'partsphere'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-28 10:30:54
