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
) ENGINE=InnoDB AUTO_INCREMENT=284 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (240,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','8','Uploaded PACKING_VIDEO for order ORD-20261224-RKHAE.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 06:05:30','2026-12-24 06:05:30'),(241,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','11','Created quotation QT-20261224-R1-TUQL (rev 1) for PR-QAQT-1.','127.0.0.1',NULL,NULL,'2026-12-24 06:06:08','2026-12-24 06:06:08'),(242,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','6','Order ORD-20261224-RKHAE marked SHIPPED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 06:10:41','2026-12-24 06:10:41'),(243,17,'surya','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','8','Technician confirmed delivery for ORD-20261224-RKHAE. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review\": \"nice thank u\"}','2026-12-24 06:11:47','2026-12-24 06:11:47'),(244,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','67','Set \'honda\' active=0','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 02:46:11','2026-12-26 02:46:11'),(245,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','67','Set \'honda\' active=1','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 02:46:13','2026-12-26 02:46:13'),(246,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','13','Supplier application SUP-2026-UM3CL (new) submitted publicly. No login account created.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 02:49:13','2026-12-26 02:49:13'),(247,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_DOCUMENT_REVIEWED','technicians','App\\Models\\TechnicianDocument','30','Reviewed Live Selfie for surya shop: APPROVED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review_status\": \"APPROVED\", \"technician_profile_id\": 14}','2026-12-26 03:04:54','2026-12-26 03:04:54'),(248,1,'PARTSPHERE Administrator','SUPER_ADMIN','THEME_UPDATED','settings','App\\Models\\Setting',NULL,'Updated theme colours: primary=#1E242B, accent=#B45309.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 03:11:54','2026-12-26 03:11:54'),(249,1,'PARTSPHERE Administrator','SUPER_ADMIN','PROFILE_PHOTO_UPDATED','profile','App\\Models\\User','1','Updated profile photo for subisha2002.m@gmail.com.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 03:15:45','2026-12-26 03:15:45'),(250,1,'PARTSPHERE Administrator','SUPER_ADMIN','THEME_UPDATED','settings','App\\Models\\Setting',NULL,'Updated theme colours: primary=#102A35, accent=#147D72.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 03:26:24','2026-12-26 03:26:24'),(251,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9898989898.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"9898989898\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-26 03:44:33','2026-12-26 03:44:33'),(252,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','20','Technician Murugan Ganthi (Sri Murugan Auto Parts) registered (mobile verification: VERIFIED).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"city\": \"Surandai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-26 03:55:56','2026-12-26 03:55:56'),(253,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGOUT','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:03:18','2026-12-26 04:03:18'),(254,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','35','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-26 04:03:30','2026-12-26 04:03:30'),(255,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','36','Uploaded Live Selfie via CAMERA.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-26 04:03:44','2026-12-26 04:03:44'),(256,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','37','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-26 04:03:50','2026-12-26 04:03:50'),(257,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','38','Uploaded Identity Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-26 04:03:55','2026-12-26 04:03:55'),(258,23,'Murugan Ganthi','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','20','Technician Murugan Ganthi submitted documents for verification.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"to_status\": \"UNDER_REVIEW\", \"from_status\": \"PENDING\"}','2026-12-26 04:04:11','2026-12-26 04:04:11'),(259,23,'Murugan Ganthi','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','23','User ganthimurugan1977@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:04:18','2026-12-26 04:04:18'),(260,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for subisha2002.m@gmail.com','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"email\": \"subisha2002.m@gmail.com\"}','2026-12-26 04:08:12','2026-12-26 04:08:12'),(261,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-26 04:08:17','2026-12-26 04:08:17'),(262,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_CREATED','catalogue','App\\Models\\PartCategory','73','Created category \'AC Parts\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:10:08','2026-12-26 04:10:08'),(263,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','74','Created subcategory \'Compressor\' under \'AC Parts\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:10:28','2026-12-26 04:10:28'),(264,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','15','Created part \'Rotary AC Compressor\' (AC Parts) as OUR_STOCK.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:12:55','2026-12-26 04:12:55'),(265,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','10','Updated part \'Engine\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:13:55','2026-12-26 04:13:55'),(266,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','20','Sri Murugan Auto Parts transitioned from UNDER_REVIEW to VERIFIED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"UNDER_REVIEW\"}','2026-12-26 04:15:51','2026-12-26 04:15:51'),(267,23,'Murugan Ganthi','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','23','User ganthimurugan1977@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-26 04:17:26','2026-12-26 04:17:26'),(268,23,'Murugan Ganthi','TECHNICIAN','PASSWORD_CHANGED','profile','App\\Models\\User','23','Password changed for ganthimurugan1977@gmail.com. Other active sessions revoked.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:20:40','2026-12-26 04:20:40'),(269,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','10','Updated part \'Engine\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:21:34','2026-12-26 04:21:34'),(270,17,'surya','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','17','User subipcs@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:27:37','2026-12-26 04:27:37'),(271,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','14','Supplier application SUP-2026-ZPWLX (surya) submitted publicly. No login account created.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:28:47','2026-12-26 04:28:47'),(272,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','15','Updated part \'Rotary AC Compressor\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:47:33','2026-12-26 04:47:33'),(273,23,'Murugan Ganthi','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','13','Parts request PR-20261226-NFTJZ submitted by Sri Murugan Auto Parts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:48:17','2026-12-26 04:48:17'),(274,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','12','Created quotation QT-20261226-R1-0UMG (rev 1) for PR-20261226-NFTJZ.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:49:12','2026-12-26 04:49:12'),(275,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','16','Created part \'pump\' (AC Parts) as OUR_STOCK.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 04:50:57','2026-12-26 04:50:57'),(276,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','15','Updated part \'Rotary AC Compressor\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:06:12','2026-12-26 05:06:12'),(277,23,'Murugan Ganthi','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','15','Quotation QT-20261226-R1-0UMG accepted. Order ORD-20261226-9JHF9 and Invoice PS-INV-20261226-00002-2PJ generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:07:04','2026-12-26 05:07:04'),(278,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','16','Updated part \'pump\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:07:44','2026-12-26 05:07:44'),(279,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','9','Uploaded PACKING_VIDEO for order ORD-20261226-9JHF9.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:08:42','2026-12-26 05:08:42'),(280,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','10','Uploaded PACKING_VIDEO for order ORD-20261226-9JHF9.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:09:17','2026-12-26 05:09:17'),(281,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','7','Order ORD-20261226-9JHF9 marked SHIPPED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:09:43','2026-12-26 05:09:43'),(282,23,'Murugan Ganthi','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','15','Technician confirmed delivery for ORD-20261226-9JHF9. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review\": \"hloogggg\"}','2026-12-26 05:11:46','2026-12-26 05:11:46'),(283,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','15','Payment confirmed SUCCESS for order ORD-20261226-9JHF9.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-26 05:12:00','2026-12-26 05:12:00');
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
INSERT INTO `cache` VALUES ('partsphere_cache_30466c9e1da8d66904c3370b4ceb6a84','i:1;',1798283291),('partsphere_cache_30466c9e1da8d66904c3370b4ceb6a84:timer','i:1798283291;',1798283291),('partsphere_cache_33b707d29782fa931b3ebd3114ff16e4','i:3;',1798279113),('partsphere_cache_33b707d29782fa931b3ebd3114ff16e4:timer','i:1798279113;',1798279113),('partsphere_cache_4b0b5f2bcd4a723ff3b54357050829eb','i:1;',1798111979),('partsphere_cache_4b0b5f2bcd4a723ff3b54357050829eb:timer','i:1798111979;',1798111979),('partsphere_cache_5a1860cd025541c896624da43efe55f6','i:2;',1798281776),('partsphere_cache_5a1860cd025541c896624da43efe55f6:timer','i:1798281776;',1798281776),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba','i:2;',1798279147),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba:timer','i:1798279147;',1798279147),('partsphere_cache_90dcd7ae8621f08225cb4fc44e6ba603','i:1;',1798111945),('partsphere_cache_90dcd7ae8621f08225cb4fc44e6ba603:timer','i:1798111945;',1798111945),('partsphere_cache_chat:hb:1','b:1;',1798281740),('partsphere_cache_chat:hb:17','b:1;',1798279083),('partsphere_cache_chat:hb:23','b:1;',1798283261),('partsphere_cache_d1b2a71c2ac25438862edb55279be996','i:30;',1798281770),('partsphere_cache_d1b2a71c2ac25438862edb55279be996:timer','i:1798281770;',1798281770),('partsphere_cache_d435a6cdd786300dff204ee7c2ef942d3e9034e2','i:1;',1798278699),('partsphere_cache_d435a6cdd786300dff204ee7c2ef942d3e9034e2:timer','i:1798278699;',1798278699),('partsphere_cache_d4b9dc0862287b9659d599fee7f3a4fe','i:4;',1798111974),('partsphere_cache_d4b9dc0862287b9659d599fee7f3a4fe:timer','i:1798111974;',1798111974),('partsphere_cache_e2e53329cbaaced64a6ce4611700638c','i:1;',1798112229),('partsphere_cache_e2e53329cbaaced64a6ce4611700638c:timer','i:1798112229;',1798112229);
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
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversation_participants`
--

LOCK TABLES `conversation_participants` WRITE;
/*!40000 ALTER TABLE `conversation_participants` DISABLE KEYS */;
INSERT INTO `conversation_participants` VALUES (17,6,1,'ADMIN','2026-12-24 07:50:31',16,'2026-12-26 05:01:17',1,'2026-12-24 02:20:31','2026-12-26 05:01:17'),(18,6,17,'MEMBER','2026-12-24 05:43:39',16,'2026-12-26 03:34:03',1,'2026-12-24 05:43:39','2026-12-26 03:34:03'),(19,7,1,'ADMIN','2026-12-24 06:10:46',15,'2026-12-26 05:05:16',1,'2026-12-24 06:10:46','2026-12-26 05:05:16'),(20,7,17,'MEMBER','2026-12-24 06:10:46',15,'2026-12-26 03:34:07',1,'2026-12-24 06:10:46','2026-12-26 05:01:37'),(21,6,23,'MEMBER','2026-12-26 04:15:58',NULL,NULL,1,'2026-12-26 04:15:58','2026-12-26 04:15:58'),(22,8,1,'ADMIN','2026-12-26 05:01:25',NULL,NULL,1,'2026-12-26 05:01:25','2026-12-26 05:12:00'),(23,8,23,'MEMBER','2026-12-26 05:01:25',NULL,NULL,1,'2026-12-26 05:01:25','2026-12-26 05:12:00');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversations`
--

LOCK TABLES `conversations` WRITE;
/*!40000 ALTER TABLE `conversations` DISABLE KEYS */;
INSERT INTO `conversations` VALUES (6,'GROUP','All Technicians','all-technicians',1,'2026-12-26 03:33:06','2026-12-24 02:20:31','2026-12-26 03:33:06'),(7,'DIRECT','surya',NULL,1,'2026-12-24 06:11:51','2026-12-24 06:10:46','2026-12-24 06:11:51'),(8,'DIRECT','Murugan Ganthi',NULL,1,'2026-12-26 05:12:00','2026-12-26 05:01:25','2026-12-26 05:12:00');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_evidence`
--

LOCK TABLES `delivery_evidence` WRITE;
/*!40000 ALTER TABLE `delivery_evidence` DISABLE KEYS */;
INSERT INTO `delivery_evidence` VALUES (7,8,6,14,'UNBOXING_VIDEO','private','delivery/8/80822341-2974-4467-900f-b55da736e276.webm','9594575-uhd_4096_2160_25fps-compressed.webm','video/webm',1468251,1,1,1,NULL,'2026-12-24 06:11:47','2026-12-24 06:11:37','2026-12-24 06:11:47'),(8,15,7,20,'UNBOXING_VIDEO','private','delivery/15/9ebb92cb-012d-439f-a129-d445a430192b.webm','7855142-uhd_3840_2160_25fps-compressed.webm','video/webm',1219425,1,1,1,NULL,'2026-12-26 05:11:45','2026-12-26 05:10:17','2026-12-26 05:11:45');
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
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (13,11,'Engine (toyota)','0001',NULL,1,1200.00,1.00,12.00,1212.00,'2026-12-24 05:50:17','2026-12-24 05:50:17'),(14,12,'Rotary AC Compressor (GMCC)','QX-123',NULL,1,4500.00,3.00,135.00,4635.00,'2026-12-26 05:07:04','2026-12-26 05:07:04');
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
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (11,'PS-INV-20261224-00001-YFP','ORDER',8,14,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"surandai\", \"name\": \"surya\", \"email\": \"subipcs@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"surandai, surandai, tenkasi, Tamil Nadu, 627859\", \"pincode\": \"627859\", \"workshop_name\": \"surya shop\"}',1200.00,12.00,10.00,0.00,1222.00,'PENDING','2026-12-24','2026-12-24','2026-12-24',NULL,NULL,'invoices/ORDER/PS-INV-20261224-00001-YFP.pdf',0,17,'2026-12-24 05:50:17','2026-12-24 06:11:47'),(12,'PS-INV-20261226-00002-2PJ','ORDER',15,20,'2026-12-26','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"Murugan Ganthi\", \"email\": \"ganthimurugan1977@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9898989898\", \"address\": \"No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 627859\", \"pincode\": \"627859\", \"workshop_name\": \"Sri Murugan Auto Parts\"}',4500.00,135.00,0.00,0.00,4635.00,'SUCCESS','2026-12-26','2026-12-26','2026-12-26',NULL,NULL,'invoices/ORDER/PS-INV-20261226-00002-2PJ.pdf',0,23,'2026-12-26 05:07:04','2026-12-26 05:12:00');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_reads`
--

LOCK TABLES `message_reads` WRITE;
/*!40000 ALTER TABLE `message_reads` DISABLE KEYS */;
INSERT INTO `message_reads` VALUES (6,14,17,'2026-12-26 02:43:54'),(7,15,1,'2026-12-26 05:01:11'),(8,16,1,'2026-12-26 05:01:15');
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
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (14,7,1,NULL,'📦 Order ORD-20261224-RKHAE has been SHIPPED. Open your Order Details to watch the packing video and confirm delivery: /technician/orders/8','TEXT',0,NULL,NULL,'2026-12-24 06:10:46','2026-12-24 06:10:46',NULL),(15,7,17,NULL,'✅ Delivery confirmed for order ORD-20261224-RKHAE. Unboxing video & review submitted. Status: DELIVERED.','TEXT',0,NULL,NULL,'2026-12-24 06:11:51','2026-12-24 06:11:51',NULL),(16,6,17,NULL,'hi','TEXT',0,NULL,NULL,'2026-12-26 03:33:06','2026-12-26 03:33:06',NULL),(17,8,1,NULL,'📦 Order ORD-20261226-9JHF9 has been SHIPPED. View Order Details: /technician/orders/15 [[PACKING_VIDEO:10]]','TEXT',0,NULL,NULL,'2026-12-26 05:09:43','2026-12-26 05:09:43',NULL),(18,8,23,NULL,'✅ Delivery confirmed for order ORD-20261226-9JHF9. Unboxing video & review submitted. Status: DELIVERED. /admin/orders/15 [[UNBOXING_VIDEO:8]]','TEXT',0,NULL,NULL,'2026-12-26 05:11:46','2026-12-26 05:11:46',NULL),(19,8,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261226-9JHF9. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-26 05:12:00','2026-12-26 05:12:00',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=141 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (124,22,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-TUQL for PR-QAQT-1 is ready for review (Rs. 5469.23).','info','/technician/quotations',NULL,'SENT','2026-12-24 06:06:08',NULL,NULL,'2026-12-24 06:06:04','2026-12-24 06:06:08'),(125,17,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261224-RKHAE has been SHIPPED. View packing video in Order Details.','info','/technician/orders/8',NULL,'SENT','2026-12-24 06:10:46',NULL,NULL,'2026-12-24 06:10:41','2026-12-24 06:10:46'),(126,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261224-RKHAE marked DELIVERED by technician. Review: nice thank u','success','/admin/orders/8',NULL,'SENT','2026-12-24 06:11:51',NULL,NULL,'2026-12-24 06:11:47','2026-12-24 06:11:51'),(127,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: new (9090909090) submitted application SUP-2026-UM3CL.','warning','/admin/supplier-verifications?tab=PENDING&highlight=13',NULL,'SENT','2026-12-26 02:49:22',NULL,NULL,'2026-12-26 02:49:13','2026-12-26 02:49:22'),(128,1,'CHAT_MESSAGE','New Group Message (All Technicians)','surya: hi','info','/admin/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 03:33:06','2026-12-26 03:33:06'),(129,23,'TECHNICIAN_REGISTERED','Registration Created','Your registration application has been received and is pending Super Admin verification.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 03:55:56','2026-12-26 03:55:56'),(130,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Murugan Ganthi (Sri Murugan Auto Parts, Surandai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=20','{\"technician_profile_id\": 20}','SENT','2026-12-26 03:56:01',NULL,NULL,'2026-12-26 03:55:56','2026-12-26 03:56:01'),(131,1,'TECHNICIAN_SUBMITTED_FOR_REVIEW','Technician Ready for Verification','Murugan Ganthi (Sri Murugan Auto Parts) submitted all 5 documents for review.','warning','/admin/technicians/20','{\"technician_profile_id\": 20}','SENT','2026-12-26 04:04:17',NULL,NULL,'2026-12-26 04:04:11','2026-12-26 04:04:17'),(132,23,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success',NULL,NULL,'SENT','2026-12-26 04:15:57',NULL,NULL,'2026-12-26 04:15:51','2026-12-26 04:15:57'),(133,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: surya (8989898989) submitted application SUP-2026-ZPWLX.','warning','/admin/supplier-verifications?tab=PENDING&highlight=14',NULL,'SENT','2026-12-26 04:28:52',NULL,NULL,'2026-12-26 04:28:47','2026-12-26 04:28:52'),(134,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Auto Parts submitted PR-20261226-NFTJZ (1.5 Ton Split AC).','warning','/admin/parts-requests',NULL,'SENT','2026-12-26 04:48:22',NULL,NULL,'2026-12-26 04:48:17','2026-12-26 04:48:22'),(135,23,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261226-R1-0UMG for PR-20261226-NFTJZ is ready for review (Rs. 4635).','info','/technician/quotations',NULL,'SENT','2026-12-26 04:49:12',NULL,NULL,'2026-12-26 04:49:07','2026-12-26 04:49:12'),(136,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261226-9JHF9 confirmed. Invoice PS-INV-20261226-00002-2PJ generated (Payment PENDING).','success','/admin/orders/15',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 05:07:04','2026-12-26 05:07:04'),(137,23,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261226-9JHF9 is confirmed. Invoice PS-INV-20261226-00002-2PJ is available under My Orders.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 05:07:04','2026-12-26 05:07:04'),(138,23,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261226-9JHF9 has been SHIPPED. View packing video in Order Details.','info','/technician/orders/15',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 05:09:43','2026-12-26 05:09:43'),(139,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261226-9JHF9 marked DELIVERED by technician. Review: hloogggg','success','/admin/orders/15',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 05:11:46','2026-12-26 05:11:46'),(140,23,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261226-9JHF9 has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-26 05:12:00','2026-12-26 05:12:00');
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (9,8,10,'Engine','toyota','0001',1,1,1200.00,1.00,12.00,1212.00,'2026-12-24 05:50:17','2026-12-24 05:50:17'),(10,15,15,'Rotary AC Compressor','GMCC','QX-123',1,1,4500.00,3.00,135.00,4635.00,'2026-12-26 05:07:04','2026-12-26 05:07:04');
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
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (8,'ORD-20261224-RKHAE',9,9,14,1200.00,12.00,10.00,0.00,1222.00,'surandai, surandai, tenkasi, Tamil Nadu, 627859','surya','9080280818','DELIVERED','PENDING','2026-12-24 05:50:17','2026-12-24 06:05:29',NULL,NULL,NULL,'2026-12-24 06:10:41','2026-12-24 06:10:41','2026-12-24 06:11:47','nice thank u',NULL,NULL,NULL,NULL,'2026-12-24 05:50:17','2026-12-24 06:11:47',NULL),(15,'ORD-20261226-9JHF9',12,13,20,4500.00,135.00,0.00,0.00,4635.00,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 627859','Murugan Ganthi','9898989898','DELIVERED','SUCCESS','2026-12-26 05:07:04','2026-12-26 05:08:42','2026-12-26 05:11:59','2026-12-26 05:11:59',1,'2026-12-26 05:09:42','2026-12-26 05:09:42','2026-12-26 05:11:45','hloogggg',NULL,NULL,NULL,NULL,'2026-12-26 05:07:04','2026-12-26 05:11:59',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_verifications`
--

LOCK TABLES `otp_verifications` WRITE;
/*!40000 ALTER TABLE `otp_verifications` DISABLE KEYS */;
INSERT INTO `otp_verifications` VALUES (10,'9080280818','TECHNICIAN_REGISTRATION','$2y$12$mr8VjwQxSgXrQHzw24pZgeUh5vv0agA0ZWcjRTObjj81/nc0Sgwym','2026-12-24 05:44:46',0,5,'2026-12-24 05:40:01','2026-12-24 05:39:55','$2y$12$qox7Do7ikejWq3E2xfUyj.7t3DPdHDjP4i4hgb21biHDXUeAmPoSe','2026-12-24 06:09:55','2026-12-24 05:41:14','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-24 05:39:47','2026-12-24 05:41:14'),(11,'9898989898','TECHNICIAN_REGISTRATION','$2y$12$gyWJ0XGypJRmiPR9HnNU7ezQKqPiYFRLiPc7v.o7wX.B.L4ByziIu','2026-12-26 03:49:26',0,5,'2026-12-26 03:44:41','2026-12-26 03:44:33','$2y$12$e3m3TdwS9Clb9VvRmD9qxu1pdGcKC6eV8zFAQCZrJ7RkUvZt6p8gi','2026-12-26 04:14:33','2026-12-26 03:55:56','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-26 03:44:26','2026-12-26 03:55:56');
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packing_evidence`
--

LOCK TABLES `packing_evidence` WRITE;
/*!40000 ALTER TABLE `packing_evidence` DISABLE KEYS */;
INSERT INTO `packing_evidence` VALUES (8,8,6,1,0,1,1,'PACKING_VIDEO','private','packing/8/e4f1fda7-a438-47f2-bb38-a95787bf11df.webm','4520154-hd_1920_1080_30fps-compressed.webm','video/webm',636061,'UPLOAD',NULL,1,'2026-12-24 06:05:29','2026-12-24 06:10:41'),(10,15,7,1,0,1,1,'PACKING_VIDEO','private','packing/15/dff08711-c4e4-4903-b4b7-e5da33d08715.webm','7855142-uhd_3840_2160_25fps-compressed.webm','video/webm',1207932,'UPLOAD',NULL,1,'2026-12-26 05:09:16','2026-12-26 05:09:42');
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
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `part_categories`
--

LOCK TABLES `part_categories` WRITE;
/*!40000 ALTER TABLE `part_categories` DISABLE KEYS */;
INSERT INTO `part_categories` VALUES (66,NULL,'bike','bike-5wzp',NULL,0.00,NULL,1,'2026-12-24 05:31:55','2026-12-24 05:31:55',NULL),(67,66,'honda','bike-honda-6tck',NULL,0.00,NULL,1,'2026-12-24 05:32:10','2026-12-26 02:46:13',NULL),(73,NULL,'AC Parts','ac-parts-9bei',NULL,0.00,NULL,1,'2026-12-26 04:10:08','2026-12-26 04:10:08',NULL),(74,73,'Compressor','ac-parts-compressor-nnj4',NULL,0.00,NULL,1,'2026-12-26 04:10:28','2026-12-26 04:10:28',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts`
--

LOCK TABLES `parts` WRITE;
/*!40000 ALTER TABLE `parts` DISABLE KEYS */;
INSERT INTO `parts` VALUES (10,66,'bike',67,'honda','Engine','toyota','0001','honda11',NULL,NULL,NULL,1.00,'NEW','Nos',1200.00,1100.00,12,'SUPPLIER_STOCK','OUT_OF_STOCK',NULL,NULL,'nothing','sphere-parts/041c0bc0-1eac-4c5d-8c66-23f20104d4e5.png','[{\"id\": \"4c605a68-4f36-45c4-bade-5deda2957101\", \"file_path\": \"sphere-parts/041c0bc0-1eac-4c5d-8c66-23f20104d4e5.png\", \"file_size\": 490721, \"mime_type\": \"image/png\", \"is_primary\": true, \"original_name\": \"screencapture-localhost-5173-admin-orders-4-2026-12-24-11_55_52.png\"}]',1,0,'2026-12-24 05:39:26','2026-12-26 04:39:07',NULL),(15,73,'AC Parts',74,'Compressor','Rotary AC Compressor','GMCC','QX-123','1.5 Ton Split AC',NULL,NULL,NULL,3.00,'NEW','Nos',4500.00,3500.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Rotary compressor for split air conditioner.','sphere-parts/8ad66e85-116b-46c2-a3fc-ebc246c4f2ef.jpg','[{\"id\": \"f255ceb1-6d7c-4b48-a666-850bd3b82a05\", \"file_path\": \"sphere-parts/8ad66e85-116b-46c2-a3fc-ebc246c4f2ef.jpg\", \"file_size\": 114892, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"JU3DA-uQgx1zsmX4OTG5YJJhd52jDNaX1E7E95i9Xt1IEJBMmMvEcl2nfMaqFpLjd0IDsy5KomaKlOrz5DjuKsh-OUVrmwFS3EYu0Tu6lT2JWGg9P_eQxiYg-bpBBFXS7-Gx9C_cYCjumxiMU6jq8H\"}]',1,0,'2026-12-26 04:12:55','2026-12-26 05:06:12',NULL),(16,73,'AC Parts',74,'Compressor','pump',NULL,'9999',NULL,NULL,NULL,NULL,1.00,'NEW','Nos',1200.00,1300.00,NULL,'OUR_STOCK','OUT_OF_STOCK',NULL,NULL,NULL,'sphere-parts/bb233a87-be09-4751-b138-5bd6045f5286.png','[{\"id\": \"0cf86476-4bd0-416d-983a-7955a9725344\", \"file_path\": \"sphere-parts/bb233a87-be09-4751-b138-5bd6045f5286.png\", \"file_size\": 673230, \"mime_type\": \"image/png\", \"is_primary\": true, \"original_name\": \"screencapture-localhost-5173-register-2026-12-26-14_45_09.png\"}]',0,1,'2026-12-26 04:50:56','2026-12-26 05:07:44',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_request_items`
--

LOCK TABLES `parts_request_items` WRITE;
/*!40000 ALTER TABLE `parts_request_items` DISABLE KEYS */;
INSERT INTO `parts_request_items` VALUES (11,9,NULL,'honda11','bike','honda','honda11',10,0,'Engine','toyota','0001',1,NULL,'ANY','nothing','[{\"id\": \"963aada2-e19b-40bd-9292-de7fdb6ed2c8\", \"file_path\": \"requests/9/e418c372-1708-4969-8ee0-f7d4dba319c9.png\", \"mime_type\": \"image/png\", \"photo_type\": \"reference_image\", \"original_name\": \"screencapture-figma-design-GO0XLzfqCwprNvSwk7HXRh-Spare-Parts-Marketplace-Low-Fidelity-Wireframes-2026-12-24-13_16_06.png\"}]',0,'2026-12-24 05:49:21','2026-12-24 05:49:25'),(16,13,NULL,'1.5 Ton Split AC','AC Parts','Compressor','1.5 Ton Split AC',15,0,'Rotary AC Compressor','GMCC','QX-123',1,NULL,'ANY',NULL,'[{\"id\": \"19942e89-5c91-4cc2-8e03-c2e15488ddc0\", \"file_path\": \"requests/13/91fe405d-ee03-45a0-b0ad-079938be7be7.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"JU3DA-uQgx1zsmX4OTG5YJJhd52jDNaX1E7E95i9Xt1IEJBMmMvEcl2nfMaqFpLjd0IDsy5KomaKlOrz5DjuKsh-OUVrmwFS3EYu0Tu6lT2JWGg9P_eQxiYg-bpBBFXS7-Gx9C_cYCjumxiMU6jq8H\"}]',0,'2026-12-26 04:48:17','2026-12-26 04:48:23');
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
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_requests`
--

LOCK TABLES `parts_requests` WRITE;
/*!40000 ALTER TABLE `parts_requests` DISABLE KEYS */;
INSERT INTO `parts_requests` VALUES (9,'PR-20261224-QLLHC',14,'honda11','bike','honda','toyota','honda11',NULL,NULL,NULL,'toyota','honda11',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'surandai, surandai, tenkasi, Tamil Nadu, 627859','surya','9080280818','ACCEPTED',NULL,NULL,NULL,'2026-12-24 05:49:21','2026-12-24 05:50:17',NULL),(13,'PR-20261226-NFTJZ',20,'1.5 Ton Split AC','AC Parts','Compressor','GMCC','1.5 Ton Split AC',NULL,NULL,NULL,'GMCC','1.5 Ton Split AC',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'No. 25, Main Road, Surandai, Tamil Nadu, Surandai, Tenkasi, Tamil Nadu, 627859','Murugan Ganthi','9898989898','ACCEPTED',NULL,NULL,NULL,'2026-12-26 04:48:17','2026-12-26 05:07:04',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (72,'App\\Models\\User',1,'partsphere-web','0bb7bcf01fd138bf68975a5e7e1f5e7f586993210afe829735451e3a1254e707','[\"admin:*\"]','2026-12-26 05:12:10',NULL,'2026-12-26 04:08:17','2026-12-26 05:12:10'),(73,'App\\Models\\User',23,'partsphere-web','69fc58538110198b0ddb1d4b723f95168b66263e19448519267458b9a94ba4af','[\"technician:*\"]','2026-12-26 05:37:11',NULL,'2026-12-26 04:17:26','2026-12-26 05:37:11');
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
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES (10,9,11,10,'Engine','toyota','0001',NULL,NULL,1,1200.00,1.00,12.00,1212.00,'WAREHOUSE','2026-12-24 05:50:03','2026-12-24 05:50:03'),(13,12,16,15,'Rotary AC Compressor','GMCC','QX-123',NULL,NULL,1,4500.00,3.00,135.00,4635.00,'WAREHOUSE','2026-12-26 04:49:07','2026-12-26 04:49:07');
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
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES (9,'QT-20261224-R1-KEUP',9,14,1,NULL,1200.00,12.00,10.00,0.00,1222.00,'2026-12-31','ACCEPTED',NULL,'jjjj',NULL,'2026-12-24 05:50:03','2026-12-24 05:50:17',1,'2026-12-24 05:50:03','2026-12-24 05:50:17',NULL),(12,'QT-20261226-R1-0UMG',13,20,1,NULL,4500.00,135.00,0.00,0.00,4635.00,'2027-01-02','ACCEPTED',NULL,NULL,NULL,'2026-12-26 04:49:07','2026-12-26 05:07:04',1,'2026-12-26 04:49:07','2026-12-26 05:07:04',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipments`
--

LOCK TABLES `shipments` WRITE;
/*!40000 ALTER TABLE `shipments` DISABLE KEYS */;
INSERT INTO `shipments` VALUES (6,8,NULL,NULL,'2026-12-24',NULL,'2026-12-24','DELIVERED',NULL,1,'2026-12-24 06:10:41','2026-12-24 06:11:47'),(7,15,NULL,NULL,'2026-12-26',NULL,'2026-12-26','DELIVERED',NULL,1,'2026-12-26 05:09:42','2026-12-26 05:11:45');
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
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (25,'VENDOR_AVAILABLE_STOCK',10,12,'ADJUSTMENT_IN',1,0,1,NULL,NULL,'Initial supplier stock added while creating part.',1,'2026-12-24 05:39:26','2026-12-24 05:39:26'),(26,'VENDOR_AVAILABLE_STOCK',10,12,'ORDER_CONFIRMATION',-1,1,0,'Order',8,'Order ORD-20261224-RKHAE confirmed — reduced supplier stock.',17,'2026-12-24 05:50:17','2026-12-24 05:50:17'),(27,'SUPER_ADMIN_WAREHOUSE_STOCK',15,NULL,'ADJUSTMENT_IN',20,0,20,NULL,NULL,'Stock quantity edited on part \'Rotary AC Compressor\' (0 → 20).',1,'2026-12-26 05:06:12','2026-12-26 05:06:12'),(28,'SUPER_ADMIN_WAREHOUSE_STOCK',15,NULL,'RESERVATION',1,0,1,'Order',15,'Reserved 1 unit(s) for Order #15.',23,'2026-12-26 05:07:04','2026-12-26 05:07:04'),(29,'SUPER_ADMIN_WAREHOUSE_STOCK',15,NULL,'DISPATCH',-1,20,19,'Order',15,'Dispatched 1 unit(s) for Order #15.',1,'2026-12-26 05:09:42','2026-12-26 05:09:42');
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
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_documents`
--

LOCK TABLES `technician_documents` WRITE;
/*!40000 ALTER TABLE `technician_documents` DISABLE KEYS */;
INSERT INTO `technician_documents` VALUES (30,14,'LIVE_SELFIE','private','technicians/14/79be3fa1-030a-40f4-83c5-b4a7b9269982.jpg','live_selfie-1798110691331.jpg','image/jpeg',135007,'b62e1826fd9b2d9e1aa6bc90af8496a1a9e98557a9ff86be14d1e70e3c7f4267','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 03:04:54','2026-12-24 05:41:31','2026-12-26 03:04:54'),(31,14,'WORKSHOP_FRONT','private','technicians/14/1f107d34-39b2-4ec4-a635-57eedc50a431.png','screencapture-figma-design-GO0XLzfqCwprNvSwk7HXRh-Spare-Parts-Marketplace-Low-Fidelity-Wireframes-2026-12-24-13_16_06.png','image/png',156766,'914f5d7b0ae46d3db2b09c7c8aa6ab9022bbd9d911e13145ca696fbcb11a4df2','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-24 05:41:35','2026-12-26 04:39:07'),(32,14,'VISITING_CARD','private','technicians/14/890415df-8e02-45de-9106-06cc40c417db.png','screencapture-figma-design-GO0XLzfqCwprNvSwk7HXRh-Spare-Parts-Marketplace-Low-Fidelity-Wireframes-2026-12-24-13_16_49.png','image/png',161661,'2732427c74338ca2292c760ea026ce23c8b765b06375eaafeeee0f8dcc63d63e','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-24 05:41:43','2026-12-26 04:39:07'),(33,14,'IDENTITY_PROOF','private','technicians/14/f86f033d-9e83-45b8-8b79-9555380ff9df.png','screencapture-figma-design-GO0XLzfqCwprNvSwk7HXRh-Spare-Parts-Marketplace-Low-Fidelity-Wireframes-2026-12-24-13_15_07.png','image/png',151286,'8c58e5ffe398dd872b0936433cdcb87ebba6ba8c6c19f04179a704e3db2319aa','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-24 05:41:57','2026-12-26 04:39:07'),(34,14,'ADDRESS_PROOF','private','technicians/14/3e90ec1c-ae7e-4765-a7eb-50fb8a1fdd1e.png','gofullpage-figma-design-GO0XLzfqCwprNvSwk7HXRh-Spare-Parts-Marketplace-Low-Fidelity-Wireframes-2026-12-24-13_15_41.png','image/png',145653,'9836c5f81764207c7d5c00b6c686d6163369bac1e02e4f44ee971e019c649de2','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-24 05:42:04','2026-12-26 04:39:07'),(35,20,'WORKSHOP_FRONT','private','technicians/20/bcec173e-bff6-475d-9688-78529a3d740c.png','screencapture-mail-google-mail-u-0-2026-12-26-13_33_52.png','image/png',1390112,'3466fcfa549c342df94e3610847bc406131adea71c1815ccdc8cf34237a6c1c0','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-26 04:03:30','2026-12-26 04:39:07'),(36,20,'LIVE_SELFIE','private','technicians/20/fcd7c69b-f752-40f7-b4a7-3ccd514aa34d.jpg','live_selfie-1798277623911.jpg','image/jpeg',118231,'765224d551b8be4e8929d88dc9c0bf64da571df6a37a8d9aa1463668c3b299c7','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-26 04:03:44','2026-12-26 04:39:07'),(37,20,'VISITING_CARD','private','technicians/20/49a0be73-2e46-4ae5-8b58-7b2cb253ec85.png','screencapture-localhost-5173-register-2026-12-26-14_45_09.png','image/png',673230,'aefe15ad6baf42845243feabf91ea2f44635ce38c43c56b5d0076c8754e31121','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-26 04:03:50','2026-12-26 04:39:07'),(38,20,'IDENTITY_PROOF','private','technicians/20/5c259417-b0e4-4265-9b15-81a85ed9c238.png','screencapture-localhost-5173-register-2026-12-26-14_45_09.png','image/png',673230,'aefe15ad6baf42845243feabf91ea2f44635ce38c43c56b5d0076c8754e31121','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-26 04:39:07','2026-12-26 04:03:55','2026-12-26 04:39:07');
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
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_profiles`
--

LOCK TABLES `technician_profiles` WRITE;
/*!40000 ALTER TABLE `technician_profiles` DISABLE KEYS */;
INSERT INTO `technician_profiles` VALUES (14,17,'surya shop','surandai','surandai','tenkasi','Tamil Nadu','627859',8.9699790,77.4310120,'கீழ சுரண்டை, சுரண்டை, Veerakeralamputhur, தென்காசி மாவட்டம், Tamil Nadu, 627859, India',7,NULL,NULL,'VERIFIED',NULL,NULL,'2026-12-24 05:42:22','2026-12-24 05:43:35',1,'2026-12-24 05:41:14','2026-12-24 05:43:35',NULL),(20,23,'Sri Murugan Auto Parts','No. 25, Main Road, Surandai, Tamil Nadu','Surandai','Tenkasi','Tamil Nadu','627859',8.9776730,77.4198960,'Sivagurunatha Puram, Surandai, Veerakeralamputhur, Tenkasi, Tamil Nadu, 627859, India',5,'Two Wheeler Spare Parts, Four Wheeler Spare Parts, AC and Fridge Parts, Vehicle Service and Maintenance.',NULL,'VERIFIED',NULL,NULL,'2026-12-26 04:04:11','2026-12-26 04:15:51',1,'2026-12-26 03:55:56','2026-12-26 04:15:51',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_verifications`
--

LOCK TABLES `technician_verifications` WRITE;
/*!40000 ALTER TABLE `technician_verifications` DISABLE KEYS */;
INSERT INTO `technician_verifications` VALUES (28,14,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',17,'2026-12-24 05:41:14','2026-12-24 05:41:14'),(29,14,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',17,'2026-12-24 05:42:22','2026-12-24 05:42:22'),(30,14,'UNDER_REVIEW','VERIFIED','Status updated to VERIFIED.',1,'2026-12-24 05:43:35','2026-12-24 05:43:35'),(31,20,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',23,'2026-12-26 03:55:56','2026-12-26 03:55:56'),(32,20,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',23,'2026-12-26 04:04:11','2026-12-26 04:04:11'),(33,20,'UNDER_REVIEW','VERIFIED','Status updated to VERIFIED.',1,'2026-12-26 04:15:51','2026-12-26 04:15:51');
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
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'PARTSPHERE Administrator','subisha2002.m@gmail.com','+91 9999999999','SUPER_ADMIN',1,'2026-12-23 05:17:36','2026-12-23 05:17:36','VERIFIED','$2y$12$cw9Bm2rtsxICgUhXEqPWPOLIbPRtkCebrV0G4zZhKcDp9SIOQImlO',NULL,'2026-12-26 04:08:17','2026-12-26 05:11:50','avatars/1/fb6e45a3-fe35-4b4d-aac1-baf5e8734462.png',0,'2026-12-23 05:48:57',NULL,NULL,NULL,'2026-12-23 04:50:44','2026-12-26 05:11:50',NULL),(17,'surya','subipcs@gmail.com','9080280818','TECHNICIAN',1,NULL,'2026-12-24 05:39:55','VERIFIED','$2y$12$cw9Bm2rtsxICgUhXEqPWPOLIbPRtkCebrV0G4zZhKcDp9SIOQImlO',NULL,'2026-12-24 05:48:03','2026-12-26 04:27:33',NULL,0,NULL,'071d6e7b344e2879c2eb1cc43c95ba7c05c5e5664571ab2576b1b45b54b4fbb2','2026-12-27 05:43:35',NULL,'2026-12-24 05:41:14','2026-12-26 04:27:33',NULL),(23,'Murugan Ganthi','ganthimurugan1977@gmail.com','9898989898','TECHNICIAN',1,NULL,'2026-12-26 03:44:33','VERIFIED','$2y$12$vFxzi78a4nE4GOTbKOGo5uNpbTkWirm1DafjpmL7CMx.0upB6yqYa',NULL,'2026-12-26 04:17:26','2026-12-26 05:37:11',NULL,0,'2026-12-26 04:20:40',NULL,NULL,NULL,'2026-12-26 03:55:56','2026-12-26 05:37:11',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_documents`
--

LOCK TABLES `vendor_documents` WRITE;
/*!40000 ALTER TABLE `vendor_documents` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_stock`
--

LOCK TABLES `vendor_stock` WRITE;
/*!40000 ALTER TABLE `vendor_stock` DISABLE KEYS */;
INSERT INTO `vendor_stock` VALUES (5,12,10,'0001','toyota',NULL,0,1100.00,'2026-12-24',NULL,'OUT_OF_STOCK',NULL,17,'2026-12-24 05:39:26','2026-12-24 05:50:17',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (11,'SUP-2026-RXLUJ','sup','sup','898989898',NULL,'subipcs@gmail.com','nnnnnnnnnnnnnn','chennai',NULL,'tamilnadu','787878',NULL,NULL,NULL,NULL,NULL,'VERIFIED','ADMIN',NULL,NULL,NULL,'2026-12-24 02:32:59',1,1,'2026-12-24 02:32:59','2026-12-24 02:32:59',NULL),(12,'SUP-2026-6O5BT','suplier','supllier','9898989898',NULL,'suryagsun05@gmail.com','north street','chennai',NULL,'tamil nadu','777777',NULL,NULL,NULL,NULL,NULL,'VERIFIED','ADMIN',NULL,NULL,NULL,'2026-12-24 05:33:36',1,1,'2026-12-24 05:33:36','2026-12-24 05:33:36',NULL),(13,'SUP-2026-UM3CL','new','new','9090909090',NULL,'new@gmail.com','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'PENDING','SELF_REGISTRATION',NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-26 02:49:13','2026-12-26 02:49:13',NULL),(14,'SUP-2026-ZPWLX','surya','surya','8989898989',NULL,'subisurya525@gmail.com','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'PENDING','SELF_REGISTRATION',NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-26 04:28:47','2026-12-26 04:28:47',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warehouse_stock`
--

LOCK TABLES `warehouse_stock` WRITE;
/*!40000 ALTER TABLE `warehouse_stock` DISABLE KEYS */;
INSERT INTO `warehouse_stock` VALUES (6,15,NULL,NULL,19,0,0,3500.00,4500.00,'INSPECTED','2026-12-26 05:06:12',1,'2026-12-26 04:12:55','2026-12-26 05:09:42'),(7,16,NULL,NULL,0,0,0,1300.00,1200.00,'INSPECTED',NULL,1,'2026-12-26 04:50:56','2026-12-26 04:50:56');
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

-- Dump completed on 2026-12-26 16:38:50
