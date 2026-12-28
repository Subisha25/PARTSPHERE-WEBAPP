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
) ENGINE=InnoDB AUTO_INCREMENT=214 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (42,NULL,NULL,NULL,'OTP_VERIFY_FAILED','auth',NULL,NULL,'Mobile OTP verification failed for 9876501234.','127.0.0.10','Symfony','{\"mobile\": \"9876501234\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:47:38','2026-12-23 20:47:38'),(43,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9876501234.','127.0.0.10','Symfony','{\"mobile\": \"9876501234\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:47:39','2026-12-23 20:47:39'),(44,6,'UAT Verified Technician','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','3','Technician UAT Verified Technician (Sphere Service Hub) registered (mobile verification: VERIFIED).','127.0.0.10','Symfony','{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 20:47:40','2026-12-23 20:47:40'),(45,6,'UAT Verified Technician','TECHNICIAN','ACCOUNT_ACTIVATED','auth','App\\Models\\User','6','Technician account technician.uat@partsphere.in activated via secure link.','127.0.0.12','Symfony',NULL,'2026-12-23 20:47:40','2026-12-23 20:47:40'),(46,6,'UAT Verified Technician','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','6','User technician.uat@partsphere.in signed in successfully.','127.0.0.13','Symfony','{\"device_name\": \"partsphere-web\"}','2026-12-23 20:47:40','2026-12-23 20:47:40'),(47,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for nobody@example.test','127.0.0.1',NULL,'{\"email\": \"nobody@example.test\"}','2026-12-23 20:57:37','2026-12-23 20:57:37'),(48,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for subisha2002.m@gmail.com','127.0.0.1',NULL,'{\"email\": \"subisha2002.m@gmail.com\"}','2026-12-23 20:57:38','2026-12-23 20:57:38'),(49,NULL,NULL,NULL,'OTP_VERIFY_FAILED','auth',NULL,NULL,'Mobile OTP verification failed for 9796876388.','127.0.0.1',NULL,'{\"mobile\": \"9796876388\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:57:40','2026-12-23 20:57:40'),(50,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9796876388.','127.0.0.1',NULL,'{\"mobile\": \"9796876388\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:57:41','2026-12-23 20:57:41'),(51,NULL,NULL,NULL,'OTP_VERIFY_FAILED','auth',NULL,NULL,'Mobile OTP verification failed for 9796876388.','127.0.0.1',NULL,'{\"mobile\": \"9796876388\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:57:41','2026-12-23 20:57:41'),(52,7,'QA Tech QA022735','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','4','Technician QA Tech QA022735 (QA Precision Motors QA022735) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 20:57:42','2026-12-23 20:57:42'),(53,7,'QA Tech QA022735','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','6','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:57:44','2026-12-23 20:57:44'),(54,7,'QA Tech QA022735','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','7','Uploaded Identity Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:57:44','2026-12-23 20:57:44'),(55,7,'QA Tech QA022735','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','8','Uploaded Address Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"ADDRESS_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:57:45','2026-12-23 20:57:45'),(56,7,'QA Tech QA022735','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','9','Uploaded Live Selfie via CAMERA.','127.0.0.1',NULL,'{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-23 20:57:45','2026-12-23 20:57:45'),(57,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_CREATED_BY_ADMIN','technicians','App\\Models\\TechnicianProfile','5','Created verified technician QA Admin Tech QA022735 (qa.act.qa022735@example.test). Activation link emailed.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:47','2026-12-23 20:57:47'),(58,8,'QA Admin Tech QA022735','TECHNICIAN','ACCOUNT_ACTIVATED','auth','App\\Models\\User','8','Technician account qa.act.qa022735@example.test activated via secure link.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:47','2026-12-23 20:57:47'),(59,8,'QA Admin Tech QA022735','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','8','User qa.act.qa022735@example.test signed in successfully.','127.0.0.1',NULL,'{\"device_name\": \"partsphere-web\"}','2026-12-23 20:57:48','2026-12-23 20:57:48'),(60,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','2','Supplier application SUP-2026-OSWXM (QA Apex Supplier QA022735) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:49','2026-12-23 20:57:49'),(61,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_VERIFIED','suppliers','App\\Models\\Vendor','2','Supplier QA Apex Supplier QA022735 (SUP-2026-OSWXM) marked VERIFIED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"Physically verified in QA E2E\", \"has_shop\": true}','2026-12-23 20:57:50','2026-12-23 20:57:50'),(62,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','3','Supplier application SUP-2026-1CDFF (QA Rej Sup QA022735) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(63,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_REJECTED','suppliers','App\\Models\\Vendor','3','Supplier QA Rej Sup QA022735 (SUP-2026-1CDFF) marked REJECTED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"QA unreachable address\", \"has_shop\": false}','2026-12-23 20:57:50','2026-12-23 20:57:50'),(64,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_CREATED','suppliers','App\\Models\\Vendor','4','Created active supplier QA Direct Spares QA022735 (SUP-2026-WHLDL) directly by Super Admin.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(65,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_CREATED','catalogue','App\\Models\\PartCategory','60','Created category \'QA Test Category QA022735\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(66,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','61','Created subcategory \'QA Sub Part QA022735\' under \'QA Test Category QA022735\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(67,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','60','Set \'QA Test Category QA022735\' active=0','127.0.0.1',NULL,NULL,'2026-12-23 20:57:51','2026-12-23 20:57:51'),(68,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','60','Set \'QA Test Category QA022735\' active=1','127.0.0.1',NULL,NULL,'2026-12-23 20:57:51','2026-12-23 20:57:51'),(69,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for nobody@example.test','127.0.0.1',NULL,'{\"email\": \"nobody@example.test\"}','2026-12-23 20:59:04','2026-12-23 20:59:04'),(70,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for subisha2002.m@gmail.com','127.0.0.1',NULL,'{\"email\": \"subisha2002.m@gmail.com\"}','2026-12-23 20:59:05','2026-12-23 20:59:05'),(71,NULL,NULL,NULL,'OTP_VERIFY_FAILED','auth',NULL,NULL,'Mobile OTP verification failed for 9753908154.','127.0.0.1',NULL,'{\"mobile\": \"9753908154\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:59:06','2026-12-23 20:59:06'),(72,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9753908154.','127.0.0.1',NULL,'{\"mobile\": \"9753908154\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:59:06','2026-12-23 20:59:06'),(73,NULL,NULL,NULL,'OTP_VERIFY_FAILED','auth',NULL,NULL,'Mobile OTP verification failed for 9753908154.','127.0.0.1',NULL,'{\"mobile\": \"9753908154\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:59:06','2026-12-23 20:59:06'),(74,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','6','Technician QB Tech QB022903 (QB Precision Motors QB022903) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 20:59:07','2026-12-23 20:59:07'),(75,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','10','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:59:07','2026-12-23 20:59:07'),(76,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','11','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(77,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','12','Uploaded Identity Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(78,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','13','Uploaded Address Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"ADDRESS_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(79,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','14','Uploaded Live Selfie via CAMERA.','127.0.0.1',NULL,'{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(80,9,'QB Tech QB022903','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','6','Technician QB Tech QB022903 submitted documents for verification.','127.0.0.1',NULL,'{\"to_status\": \"UNDER_REVIEW\", \"from_status\": \"PENDING\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(81,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','6','QB Precision Motors QB022903 transitioned from UNDER_REVIEW to VERIFIED.','127.0.0.1',NULL,'{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"UNDER_REVIEW\"}','2026-12-23 20:59:08','2026-12-23 20:59:08'),(82,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_CREATED_BY_ADMIN','technicians','App\\Models\\TechnicianProfile','7','Created verified technician QB Admin Tech QB022903 (qb.act.qb022903@example.test). Activation link emailed.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:09','2026-12-23 20:59:09'),(83,10,'QB Admin Tech QB022903','TECHNICIAN','ACCOUNT_ACTIVATED','auth','App\\Models\\User','10','Technician account qb.act.qb022903@example.test activated via secure link.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:09','2026-12-23 20:59:09'),(84,10,'QB Admin Tech QB022903','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','10','User qb.act.qb022903@example.test signed in successfully.','127.0.0.1',NULL,'{\"device_name\": \"partsphere-web\"}','2026-12-23 20:59:10','2026-12-23 20:59:10'),(85,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9638313050.','127.0.0.1',NULL,'{\"mobile\": \"9638313050\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 20:59:11','2026-12-23 20:59:11'),(86,11,'QB Rej Tech QB022903','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','8','Technician QB Rej Tech QB022903 (QB Rej Workshop) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Madurai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 20:59:11','2026-12-23 20:59:11'),(87,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','5','Supplier application SUP-2026-NXJZV (QB Apex Supplier QB022903) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(88,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_VERIFIED','suppliers','App\\Models\\Vendor','5','Supplier QB Apex Supplier QB022903 (SUP-2026-NXJZV) marked VERIFIED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"Physically verified QB\", \"has_shop\": true}','2026-12-23 20:59:12','2026-12-23 20:59:12'),(89,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','6','Supplier application SUP-2026-QP0IL (QB Rej Sup QB022903) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(90,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_REJECTED','suppliers','App\\Models\\Vendor','6','Supplier QB Rej Sup QB022903 (SUP-2026-QP0IL) marked REJECTED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"Unreachable QB\", \"has_shop\": false}','2026-12-23 20:59:12','2026-12-23 20:59:12'),(91,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_CREATED','suppliers','App\\Models\\Vendor','7','Created active supplier QB Direct Spares QB022903 (SUP-2026-1NWTR) directly by Super Admin.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(92,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_CREATED','catalogue','App\\Models\\PartCategory','62','Created category \'QB Category QB022903\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(93,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','63','Created subcategory \'QB Subcat QB022903\' under \'QB Category QB022903\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(94,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','62','Set \'QB Category QB022903\' active=0','127.0.0.1',NULL,NULL,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(95,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','62','Set \'QB Category QB022903\' active=1','127.0.0.1',NULL,NULL,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(96,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','3','Created part \'QB Compressor Relay QB022903\' (QB Category QB022903) as OUR_STOCK.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(97,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','4','Created part \'QB Blower Fan Motor QB022903\' (QB Category QB022903) as SUPPLIER_STOCK.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(98,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','5','Created part \'QB Blower Fan Motor QB022903\' (QB Category QB022903) as SUPPLIER_STOCK.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(99,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','3','Updated part \'QB Compressor Relay QB022903\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(100,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','3','Updated part \'QB Compressor Relay QB022903\'.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:15','2026-12-23 20:59:15'),(101,1,'PARTSPHERE Administrator','SUPER_ADMIN','PARTS_BULK_IMPORTED','catalogue',NULL,NULL,'Bulk Excel import completed: 2 imported, 0 failed.','127.0.0.1',NULL,'{\"failed\": 0, \"imported\": 2}','2026-12-23 20:59:15','2026-12-23 20:59:15'),(102,10,'QB Admin Tech QB022903','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','10','User qb.act.qb022903@example.test signed out.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:22','2026-12-23 20:59:22'),(103,9,'QB Tech QB022903','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','9','User qb.tech.qb022903@example.test signed out.','127.0.0.1',NULL,NULL,'2026-12-23 20:59:22','2026-12-23 20:59:22'),(104,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_REJECTED','technicians','App\\Models\\TechnicianProfile','8','QB Rej Workshop transitioned from PENDING to REJECTED.','127.0.0.1',NULL,'{\"reason\": \"Incomplete workshop docs QC\", \"to_status\": \"REJECTED\", \"from_status\": \"PENDING\"}','2026-12-23 21:00:22','2026-12-23 21:00:22'),(105,9,'QB Tech QB022903','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','2','Parts request PR-20261224-TDDMO submitted by QB Precision Motors QB022903.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:22','2026-12-23 21:00:22'),(106,1,'PARTSPHERE Administrator','SUPER_ADMIN','PO_CREATED','procurement','App\\Models\\PurchaseOrder','2','Created PO PO-20261224-YYZY for verified vendor QB Apex Spares QB022903.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:23','2026-12-23 21:00:23'),(107,1,'PARTSPHERE Administrator','SUPER_ADMIN','PO_STATUS_UPDATED','procurement','App\\Models\\PurchaseOrder','2','PO PO-20261224-YYZY -> PURCHASED.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:23','2026-12-23 21:00:23'),(108,1,'PARTSPHERE Administrator','SUPER_ADMIN','VENDOR_PAYMENT_RECORDED','procurement','App\\Models\\VendorPayment','2','Recorded vendor payment of Rs. 731.6 for PO-20261224-YYZY.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:23','2026-12-23 21:00:23'),(109,1,'PARTSPHERE Administrator','SUPER_ADMIN','PO_INSPECTED','procurement','App\\Models\\PurchaseOrder','2','Inspected PO PO-20261224-YYZY. Accepted 2 unit(s) into warehouse stock.','127.0.0.1',NULL,'{\"total_accepted\": 2}','2026-12-23 21:00:23','2026-12-23 21:00:23'),(110,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','2','Created quotation QT-20261224-R1-6JSQ (rev 1) for PR-20261224-TDDMO.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(111,9,'QB Tech QB022903','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','2','Quotation QT-20261224-R1-6JSQ accepted. Order ORD-20261224-1UUZA and Proforma PS-PI-20261224-00001-OAY generated.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(112,9,'QB Tech QB022903','TECHNICIAN','PAYMENT_SUBMITTED','payments','App\\Models\\Payment','2','Offline payment QC-UPI-QC023022 submitted for order ORD-20261224-1UUZA. Awaiting manual verification.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(113,1,'PARTSPHERE Administrator','SUPER_ADMIN','PAYMENT_VERIFIED','payments','App\\Models\\Payment','2','Verified payment #2 for ORD-20261224-1UUZA. Final Invoice PS-INV-20261224-00001-UNT generated.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:26','2026-12-23 21:00:26'),(114,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','1','Uploaded PACKAGE_PHOTO for order ORD-20261224-1UUZA.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:26','2026-12-23 21:00:26'),(115,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_DISPATCHED','fulfilment','App\\Models\\Shipment','2','Order ORD-20261224-1UUZA dispatched via QC BlueDart (BDQC023022).','127.0.0.1',NULL,NULL,'2026-12-23 21:00:27','2026-12-23 21:00:27'),(116,9,'QB Tech QB022903','TECHNICIAN','DISPUTE_CREATED','disputes','App\\Models\\Dispute','1','Dispute DSP-20261224-6YHM opened on ORD-20261224-1UUZA (DAMAGED_PART).','127.0.0.1',NULL,NULL,'2026-12-23 21:00:27','2026-12-23 21:00:27'),(117,1,'PARTSPHERE Administrator','SUPER_ADMIN','THEME_UPDATED','settings','App\\Models\\Setting',NULL,'Updated theme colours: primary=#0F3443, accent=#2CA58D.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:32','2026-12-23 21:00:32'),(118,1,'PARTSPHERE Administrator','SUPER_ADMIN','THEME_UPDATED','settings','App\\Models\\Setting',NULL,'Updated theme colours: primary=#102A35, accent=#147D72.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:32','2026-12-23 21:00:32'),(119,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for qb.sup.qb022903@example.test','127.0.0.1',NULL,'{\"email\": \"qb.sup.qb022903@example.test\"}','2026-12-23 21:00:33','2026-12-23 21:00:33'),(120,1,'PARTSPHERE Administrator','SUPER_ADMIN','DISPUTE_UPDATED','disputes','App\\Models\\Dispute','1','Dispute DSP-20261224-6YHM -> RESOLVED_REFUND.','127.0.0.1',NULL,NULL,'2026-12-23 21:00:52','2026-12-23 21:00:52'),(121,9,'QB Tech QB022903','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','3','Parts request PR-20261224-YYMM8 submitted by QB Precision Motors QB022903.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(122,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','3','Created quotation QT-20261224-R1-PKRJ (rev 1) for PR-20261224-YYMM8.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(123,9,'QB Tech QB022903','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','3','Quotation QT-20261224-R1-PKRJ accepted. Order ORD-20261224-NFLV1 and Proforma PS-PI-20261224-00002-FDU generated.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:08','2026-12-23 21:02:08'),(124,9,'QB Tech QB022903','TECHNICIAN','PAYMENT_SUBMITTED','payments','App\\Models\\Payment','3','Offline payment QF-UTR-QF023206 submitted for order ORD-20261224-NFLV1. Awaiting manual verification.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:08','2026-12-23 21:02:08'),(125,1,'PARTSPHERE Administrator','SUPER_ADMIN','PAYMENT_VERIFIED','payments','App\\Models\\Payment','3','Verified payment #3 for ORD-20261224-NFLV1. Final Invoice PS-INV-20261224-00002-35V generated.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:10','2026-12-23 21:02:10'),(126,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_DISPATCHED','fulfilment','App\\Models\\Shipment','3','Order ORD-20261224-NFLV1 dispatched via QF DTDC (DTQF023206).','127.0.0.1',NULL,NULL,'2026-12-23 21:02:11','2026-12-23 21:02:11'),(127,9,'QB Tech QB022903','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','3','Technician confirmed delivery for ORD-20261224-NFLV1. Order marked COMPLETED.','127.0.0.1',NULL,'{\"notes\": \"All received intact QF\"}','2026-12-23 21:02:12','2026-12-23 21:02:12'),(128,9,'QB Tech QB022903','TECHNICIAN','PROFILE_PHOTO_UPDATED','profile','App\\Models\\User','9','Updated profile photo for qb.tech.qb022903@example.test.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:12','2026-12-23 21:02:12'),(129,9,'QB Tech QB022903','TECHNICIAN','PROFILE_PHOTO_REMOVED','profile','App\\Models\\User','9','Removed profile photo for qb.tech.qb022903@example.test.','127.0.0.1',NULL,NULL,'2026-12-23 21:02:12','2026-12-23 21:02:12'),(130,1,'PARTSPHERE Administrator','SUPER_ADMIN','MAIL_TEST_SENT','settings',NULL,NULL,'Test email dispatched via \'smtp\' mailer to subipcs@gmail.com.','127.0.0.1',NULL,'{\"mailer\": \"smtp\", \"real_delivery\": true}','2026-12-23 21:30:21','2026-12-23 21:30:21'),(131,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9827561383.','127.0.0.1',NULL,'{\"mobile\": \"9827561383\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 21:30:53','2026-12-23 21:30:53'),(132,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','9','Technician Subi QA Technician (Subi Precision Service Centre) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 21:30:53','2026-12-23 21:30:53'),(133,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','15','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(134,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','16','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(135,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','17','Uploaded Identity Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(136,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','18','Uploaded Address Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"ADDRESS_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(137,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','19','Uploaded Live Selfie via CAMERA.','127.0.0.1',NULL,'{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(138,12,'Subi QA Technician','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','9','Technician Subi QA Technician submitted documents for verification.','127.0.0.1',NULL,'{\"to_status\": \"UNDER_REVIEW\", \"from_status\": \"PENDING\"}','2026-12-23 21:31:02','2026-12-23 21:31:02'),(139,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','9','Subi Precision Service Centre transitioned from UNDER_REVIEW to VERIFIED.','127.0.0.1',NULL,'{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"UNDER_REVIEW\"}','2026-12-23 21:31:08','2026-12-23 21:31:08'),(140,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9757760099.','127.0.0.1',NULL,'{\"mobile\": \"9757760099\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 21:31:14','2026-12-23 21:31:14'),(141,13,'Subi Rejection Test','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','10','Technician Subi Rejection Test (Rejection Test Workshop) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 21:31:14','2026-12-23 21:31:14'),(142,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_REJECTED','technicians','App\\Models\\TechnicianProfile','10','Rejection Test Workshop transitioned from PENDING to REJECTED.','127.0.0.1',NULL,'{\"reason\": \"Live SMTP QA test: uploaded proof image was unclear.\", \"to_status\": \"REJECTED\", \"from_status\": \"PENDING\"}','2026-12-23 21:31:23','2026-12-23 21:31:23'),(143,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','8','Supplier application SUP-2026-ZVS5X (Subi QA Parts Supplier) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 21:31:28','2026-12-23 21:31:28'),(144,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for subipcs+sup@gmail.com','127.0.0.1',NULL,'{\"email\": \"subipcs+sup@gmail.com\"}','2026-12-23 21:31:40','2026-12-23 21:31:40'),(145,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_VERIFIED','suppliers','App\\Models\\Vendor','8','Supplier Subi QA Parts Supplier (SUP-2026-ZVS5X) marked VERIFIED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"Live SMTP QA approval verification.\", \"has_shop\": true}','2026-12-23 21:31:40','2026-12-23 21:31:40'),(146,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','9','Supplier application SUP-2026-ENP7C (Subi QA Rejected Supplier) submitted publicly. No login account created.','127.0.0.1',NULL,NULL,'2026-12-23 21:31:51','2026-12-23 21:31:51'),(147,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUPPLIER_REJECTED','suppliers','App\\Models\\Vendor','9','Supplier Subi QA Rejected Supplier (SUP-2026-ENP7C) marked REJECTED by Super Admin.','127.0.0.1',NULL,'{\"notes\": \"Live SMTP QA test: shop address could not be verified.\", \"has_shop\": false}','2026-12-23 21:31:58','2026-12-23 21:31:58'),(148,12,'Subi QA Technician','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','12','User subipcs@gmail.com signed out.','127.0.0.1',NULL,NULL,'2026-12-23 21:32:04','2026-12-23 21:32:04'),(149,NULL,NULL,NULL,'AUTH_LOGIN_FAILED','auth',NULL,NULL,'Failed login attempt for subisha2002.m@gmail.com','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"email\": \"subisha2002.m@gmail.com\"}','2026-12-23 23:29:08','2026-12-23 23:29:08'),(150,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-23 23:29:15','2026-12-23 23:29:15'),(151,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9080280818.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"9080280818\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-23 23:44:05','2026-12-23 23:44:05'),(152,1,'PARTSPHERE Administrator','SUPER_ADMIN','CHAT_MESSAGE_PINNED','communication','App\\Models\\Message','2','Pinned announcement message #2 in All Technicians.','127.0.0.1',NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(153,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','11','Technician Arun Kumar  Copy (Sri Murugan Auto Spares) registered (mobile verification: VERIFIED).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"city\": \"Surandai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-23 23:49:23','2026-12-23 23:49:23'),(154,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','20','Uploaded Live Selfie via CAMERA.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-23 23:50:02','2026-12-23 23:50:02'),(155,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','21','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:07','2026-12-23 23:50:07'),(156,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','21','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:12','2026-12-23 23:50:12'),(157,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','21','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:26','2026-12-23 23:50:26'),(158,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','22','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:33','2026-12-23 23:50:33'),(159,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','23','Uploaded Identity Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:39','2026-12-23 23:50:39'),(160,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','24','Uploaded Address Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"ADDRESS_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-23 23:50:43','2026-12-23 23:50:43'),(161,14,'Arun Kumar  Copy','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','11','Technician Arun Kumar  Copy submitted documents for verification.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"to_status\": \"UNDER_REVIEW\", \"from_status\": \"PENDING\"}','2026-12-23 23:50:54','2026-12-23 23:50:54'),(162,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','11','Sri Murugan Auto Spares transitioned from UNDER_REVIEW to VERIFIED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"UNDER_REVIEW\"}','2026-12-23 23:56:25','2026-12-23 23:56:25'),(163,14,'Arun Kumar','TECHNICIAN','PROFILE_UPDATED','profile','App\\Models\\User','14','Updated profile details for subisurya525@gmail.com.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 00:02:52','2026-12-24 00:02:52'),(164,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9856482451.','127.0.0.1',NULL,'{\"mobile\": \"9856482451\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-24 00:03:43','2026-12-24 00:03:43'),(165,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','12','Technician Subi V2 Tech 053342 (Subi V2 Motors 053342) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-24 00:03:44','2026-12-24 00:03:44'),(166,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','25','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-24 00:03:50','2026-12-24 00:03:50'),(167,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','26','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-24 00:03:50','2026-12-24 00:03:50'),(168,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','27','Uploaded Identity Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-24 00:03:51','2026-12-24 00:03:51'),(169,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','28','Uploaded Address Proof via UPLOAD.','127.0.0.1',NULL,'{\"document_type\": \"ADDRESS_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-24 00:03:51','2026-12-24 00:03:51'),(170,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','29','Uploaded Live Selfie via CAMERA.','127.0.0.1',NULL,'{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-24 00:03:51','2026-12-24 00:03:51'),(171,15,'Subi V2 Tech 053342','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','12','Technician Subi V2 Tech 053342 submitted documents for verification.','127.0.0.1',NULL,'{\"to_status\": \"UNDER_REVIEW\", \"from_status\": \"PENDING\"}','2026-12-24 00:03:51','2026-12-24 00:03:51'),(172,15,'Subi V2 Tech 053342','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','15','User subipcs+v2053342@gmail.com signed out.','127.0.0.1',NULL,NULL,'2026-12-24 00:03:55','2026-12-24 00:03:55'),(173,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','12','Subi V2 Motors 053342 transitioned from UNDER_REVIEW to VERIFIED.','127.0.0.1',NULL,'{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"UNDER_REVIEW\"}','2026-12-24 00:03:55','2026-12-24 00:03:55'),(174,15,'Subi V2 Tech 053342','TECHNICIAN','ACCOUNT_ACTIVATED','auth','App\\Models\\User','15','Technician account subipcs+v2053342@gmail.com activated via secure link.','127.0.0.1',NULL,NULL,'2026-12-24 00:04:00','2026-12-24 00:04:00'),(175,15,'Subi V2 Tech 053342','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','15','User subipcs+v2053342@gmail.com signed in successfully.','127.0.0.1',NULL,'{\"device_name\": \"partsphere-web\"}','2026-12-24 00:04:00','2026-12-24 00:04:00'),(176,15,'Subi V2 Tech 053342','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','15','User subipcs+v2053342@gmail.com signed out.','127.0.0.1',NULL,NULL,'2026-12-24 00:04:01','2026-12-24 00:04:01'),(177,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9759329229.','127.0.0.1',NULL,'{\"mobile\": \"9759329229\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-24 00:04:01','2026-12-24 00:04:01'),(178,16,'Subi V2 Rej 053342','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','13','Technician Subi V2 Rej 053342 (Rej Workshop 053342) registered (mobile verification: VERIFIED).','127.0.0.1',NULL,'{\"city\": \"Chennai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-24 00:04:02','2026-12-24 00:04:02'),(179,16,'Subi V2 Rej 053342','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','16','User subipcs+v2rej053342@gmail.com signed out.','127.0.0.1',NULL,NULL,'2026-12-24 00:04:09','2026-12-24 00:04:09'),(180,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_REJECTED','technicians','App\\Models\\TechnicianProfile','13','Rej Workshop 053342 transitioned from PENDING to REJECTED.','127.0.0.1',NULL,'{\"reason\": \"Documents incomplete in V2 verification test.\", \"to_status\": \"REJECTED\", \"from_status\": \"PENDING\"}','2026-12-24 00:04:09','2026-12-24 00:04:09'),(181,14,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','4','Parts request PR-20261224-4289U submitted by Sri Murugan Auto Spares.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 00:11:21','2026-12-24 00:11:21'),(182,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','4','Created quotation QT-20261224-R1-TCD6 (rev 1) for PR-20261224-4289U.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 00:12:55','2026-12-24 00:12:55'),(183,14,'Arun Kumar','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','4','Quotation QT-20261224-R1-TCD6 accepted. Order ORD-20261224-G6ZGG and Proforma PS-PI-20261224-00003-YZR generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 00:13:56','2026-12-24 00:13:56'),(184,1,'PARTSPHERE Administrator','SUPER_ADMIN','THEME_UPDATED','settings','App\\Models\\Setting',NULL,'Updated theme colours: primary=#1E242B, accent=#B45309.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 00:37:30','2026-12-24 00:37:30'),(185,9,'QB Tech QB022903','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','5','Parts request PR-20261224-BZH7P submitted by QB Precision Motors QB022903.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:09','2026-12-24 00:41:09'),(186,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','5','Created quotation QT-20261224-R1-ZHQX (rev 1) for PR-20261224-BZH7P.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:18','2026-12-24 00:41:18'),(187,9,'QB Tech QB022903','TECHNICIAN','QUOTATION_REJECTED','quotations','App\\Models\\Quotation','5','Quotation QT-20261224-R1-ZHQX rejected by technician.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:19','2026-12-24 00:41:19'),(188,9,'QB Tech QB022903','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','6','Parts request PR-20261224-0PJPQ submitted by QB Precision Motors QB022903.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:19','2026-12-24 00:41:19'),(189,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','6','Created quotation QT-20261224-R1-D7VJ (rev 1) for PR-20261224-0PJPQ.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:28','2026-12-24 00:41:28'),(190,9,'QB Tech QB022903','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','5','Quotation QT-20261224-R1-D7VJ accepted. Order ORD-20261224-23VEN and Invoice PS-INV-20261224-00006-9VS generated.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:31','2026-12-24 00:41:31'),(191,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','2','Uploaded PACKING_VIDEO for order ORD-20261224-23VEN.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:39','2026-12-24 00:41:39'),(192,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','4','Order ORD-20261224-23VEN marked SHIPPED via DTDC Express (DTDC-QASIMP-061109).','127.0.0.1',NULL,NULL,'2026-12-24 00:41:40','2026-12-24 00:41:40'),(193,9,'QB Tech QB022903','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','5','Technician confirmed delivery for ORD-20261224-23VEN. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1',NULL,'{\"review\": \"[QASIMP-061109] Excellent packing and genuine relay received.\"}','2026-12-24 00:41:45','2026-12-24 00:41:45'),(194,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','5','Payment confirmed SUCCESS for order ORD-20261224-23VEN.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:51','2026-12-24 00:41:51'),(195,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_COMPLETED','orders','App\\Models\\Order','5','Order ORD-20261224-23VEN closed/completed by Super Admin.','127.0.0.1',NULL,NULL,'2026-12-24 00:41:56','2026-12-24 00:41:56'),(196,14,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','7','Parts request PR-20261224-CSCNX submitted by Sri Murugan Auto Spares.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:00:24','2026-12-24 01:00:24'),(197,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','7','Created quotation QT-20261224-R1-L70E (rev 1) for PR-20261224-CSCNX.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:01:24','2026-12-24 01:01:24'),(198,14,'Arun Kumar','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','6','Quotation QT-20261224-R1-L70E accepted. Order ORD-20261224-PMJCZ and Invoice PS-INV-20261224-00007-1T2 generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:02:02','2026-12-24 01:02:02'),(199,NULL,NULL,NULL,'SUPPLIER_APPLICATION_SUBMITTED','suppliers','App\\Models\\Vendor','10','Supplier application SUP-2026-IWOQ2 (Subi Surya) submitted publicly. No login account created.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:25:08','2026-12-24 01:25:08'),(200,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_STATUS_UPDATED','catalogue','App\\Models\\PartCategory','8','Set \'Body & Lighting\' active=0','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:28:09','2026-12-24 01:28:09'),(201,9,'QB Tech QB022903','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','8','Parts request PR-20261224-JMV7W submitted by QB Precision Motors QB022903.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:39','2026-12-24 01:29:39'),(202,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','8','Created quotation QT-20261224-R1-MWTD (rev 1) for PR-20261224-JMV7W.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:47','2026-12-24 01:29:47'),(203,9,'QB Tech QB022903','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','7','Quotation QT-20261224-R1-MWTD accepted. Order ORD-20261224-NGMNX and Invoice PS-INV-20261224-00008-ELA generated.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:48','2026-12-24 01:29:48'),(204,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','3','Uploaded PACKAGE_PHOTO for order ORD-20261224-NGMNX.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:55','2026-12-24 01:29:55'),(205,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','4','Uploaded PACKING_VIDEO for order ORD-20261224-NGMNX.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:56','2026-12-24 01:29:56'),(206,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','5','Uploaded PACKING_VIDEO for order ORD-20261224-NGMNX.','127.0.0.1',NULL,NULL,'2026-12-24 01:29:56','2026-12-24 01:29:56'),(207,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','5','Order ORD-20261224-NGMNX marked SHIPPED via Professional Couriers (PC-QAB2-065938).','127.0.0.1',NULL,NULL,'2026-12-24 01:29:57','2026-12-24 01:29:57'),(208,9,'QB Tech QB022903','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','7','Technician confirmed delivery for ORD-20261224-NGMNX. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1',NULL,'{\"review\": \"[QAB2-065938] Good packaging and genuine part.\"}','2026-12-24 01:30:04','2026-12-24 01:30:04'),(209,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','7','Payment confirmed SUCCESS for order ORD-20261224-NGMNX.','127.0.0.1',NULL,NULL,'2026-12-24 01:30:10','2026-12-24 01:30:10'),(210,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_COMPLETED','orders','App\\Models\\Order','7','Order ORD-20261224-NGMNX closed/completed by Super Admin.','127.0.0.1',NULL,NULL,'2026-12-24 01:30:15','2026-12-24 01:30:15'),(211,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','6','Payment confirmed SUCCESS for order ORD-20261224-PMJCZ.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 01:38:15','2026-12-24 01:38:15'),(212,1,'PARTSPHERE Administrator','SUPER_ADMIN','PROFILE_UPDATED','profile','App\\Models\\User','1','Updated profile details for subisha2002.m@gmail.com.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"email_changed\": true, \"mobile_changed\": true}','2026-12-24 02:07:02','2026-12-24 02:07:02'),(213,1,'PARTSPHERE Administrator','SUPER_ADMIN','AUTH_LOGOUT','auth','App\\Models\\User','1','User subisha2002.m@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-24 02:07:27','2026-12-24 02:07:27');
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
INSERT INTO `cache` VALUES ('partsphere_cache_03acfd0692521c9c69046c36ae359b18','i:1;',1798098044),('partsphere_cache_03acfd0692521c9c69046c36ae359b18:timer','i:1798098044;',1798098044),('partsphere_cache_0649494eac369a386d84ca88ca87c1c8','i:9;',1798090490),('partsphere_cache_0649494eac369a386d84ca88ca87c1c8:timer','i:1798090490;',1798090490),('partsphere_cache_0ade7c2cf97f75d009975f4d720d1fa6c19f4897','i:23;',1798079407),('partsphere_cache_0ade7c2cf97f75d009975f4d720d1fa6c19f4897:timer','i:1798079407;',1798079407),('partsphere_cache_1b6453892473a467d07372d45eb05abc2031647a','i:2;',1798042005),('partsphere_cache_1b6453892473a467d07372d45eb05abc2031647a:timer','i:1798042005;',1798042005),('partsphere_cache_2a7ba422342ecba40bef1d59ebebe5f30f4df861','i:7;',1798078717),('partsphere_cache_2a7ba422342ecba40bef1d59ebebe5f30f4df861:timer','i:1798078717;',1798078717),('partsphere_cache_356a192b7913b04c54574d18c28d46e6395428ab','i:1;',1798081274),('partsphere_cache_356a192b7913b04c54574d18c28d46e6395428ab:timer','i:1798081274;',1798081274),('partsphere_cache_5a1860cd025541c896624da43efe55f6','i:2;',1798097723),('partsphere_cache_5a1860cd025541c896624da43efe55f6:timer','i:1798097723;',1798097723),('partsphere_cache_5a41579b030a28b2142c4776961b8a21c767d89f','i:1;',1798078720),('partsphere_cache_5a41579b030a28b2142c4776961b8a21c767d89f:timer','i:1798078720;',1798078720),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba','i:1;',1798095368),('partsphere_cache_5c785c036466adea360111aa28563bfd556b5fba:timer','i:1798095368;',1798095368),('partsphere_cache_5e604a1c32cf0c17cc2aee65e46cbdbbabf60cc6','i:1;',1798078720),('partsphere_cache_5e604a1c32cf0c17cc2aee65e46cbdbbabf60cc6:timer','i:1798078720;',1798078720),('partsphere_cache_765f15a0ae2c6ca74653898cd105b409','i:9;',1798095648),('partsphere_cache_765f15a0ae2c6ca74653898cd105b409:timer','i:1798095648;',1798095648),('partsphere_cache_888c0c06b836f126238cd0ee827148bdb6eeca36','i:1;',1798078720),('partsphere_cache_888c0c06b836f126238cd0ee827148bdb6eeca36:timer','i:1798078720;',1798078720),('partsphere_cache_8d08ac7238fe5768ef887478bfe98f84','i:2;',1798089496),('partsphere_cache_8d08ac7238fe5768ef887478bfe98f84:timer','i:1798089496;',1798089496),('partsphere_cache_902ba3cda1883801594b6e1b452790cc53948fda','i:10;',1798079322),('partsphere_cache_902ba3cda1883801594b6e1b452790cc53948fda:timer','i:1798079322;',1798079322),('partsphere_cache_ac3478d69a3c81fa62e60f5c3696165a4e5e6ac4','i:2;',1798026773),('partsphere_cache_ac3478d69a3c81fa62e60f5c3696165a4e5e6ac4:timer','i:1798026773;',1798026773),('partsphere_cache_b03ae7ac21ef4842e95ba483270d3189','i:1;',1798095662),('partsphere_cache_b03ae7ac21ef4842e95ba483270d3189:timer','i:1798095662;',1798095662),('partsphere_cache_b1d5781111d84f7b3fe45a0852e59758cd7a87e5','i:4;',1798079418),('partsphere_cache_b1d5781111d84f7b3fe45a0852e59758cd7a87e5:timer','i:1798079418;',1798079418),('partsphere_cache_c1dfd96eea8cc2b62785275bca38ac261256e278','i:2;',1798078720),('partsphere_cache_c1dfd96eea8cc2b62785275bca38ac261256e278:timer','i:1798078720;',1798078720),('partsphere_cache_c57fb0efdabb5e393e2ab1b48814991b','i:1;',1798090509),('partsphere_cache_c57fb0efdabb5e393e2ab1b48814991b:timer','i:1798090509;',1798090509),('partsphere_cache_chat:hb:1','b:1;',1798097849),('partsphere_cache_chat:hb:14','b:1;',1798098014),('partsphere_cache_chat:hb:8','b:1;',1798089466),('partsphere_cache_d1b2a71c2ac25438862edb55279be996','i:1;',1798097907),('partsphere_cache_d1b2a71c2ac25438862edb55279be996:timer','i:1798097907;',1798097907),('partsphere_cache_da4b9237bacccdf19c0760cab7aec4a8359010b0','i:4;',1798022918),('partsphere_cache_da4b9237bacccdf19c0760cab7aec4a8359010b0:timer','i:1798022918;',1798022918),('partsphere_cache_ebdf4f07de396601762fa069b7eed2bf0e6ba83a','i:2;',1798026774),('partsphere_cache_ebdf4f07de396601762fa069b7eed2bf0e6ba83a:timer','i:1798026774;',1798026774),('partsphere_cache_f2bd3f7a4c66524ac041234061e56222','i:1;',1798081384),('partsphere_cache_f2bd3f7a4c66524ac041234061e56222:timer','i:1798081384;',1798081384),('partsphere_cache_f8558fa17fe596a640ac2b5005d5b864','i:1;',1798089496),('partsphere_cache_f8558fa17fe596a640ac2b5005d5b864:timer','i:1798089496;',1798089496),('partsphere_cache_fbe3fb9952d626c5af790c8f66d03b915efd9370','i:2;',1798026773),('partsphere_cache_fbe3fb9952d626c5af790c8f66d03b915efd9370:timer','i:1798026773;',1798026773);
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
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversation_participants`
--

LOCK TABLES `conversation_participants` WRITE;
/*!40000 ALTER TABLE `conversation_participants` DISABLE KEYS */;
INSERT INTO `conversation_participants` VALUES (1,1,1,'ADMIN','2026-12-24 05:16:32',4,'2026-12-24 01:27:12',1,'2026-12-23 23:46:32','2026-12-24 01:27:12'),(2,1,6,'MEMBER','2026-12-23 23:46:32',NULL,NULL,1,'2026-12-23 23:46:32','2026-12-23 23:46:32'),(3,1,8,'MEMBER','2026-12-23 23:46:32',NULL,NULL,1,'2026-12-23 23:46:32','2026-12-23 23:46:32'),(4,1,9,'MEMBER','2026-12-23 23:46:32',NULL,NULL,1,'2026-12-23 23:46:32','2026-12-23 23:46:32'),(5,1,10,'MEMBER','2026-12-23 23:46:32',NULL,NULL,1,'2026-12-23 23:46:32','2026-12-23 23:46:32'),(6,1,12,'MEMBER','2026-12-23 23:46:32',NULL,NULL,1,'2026-12-23 23:46:32','2026-12-23 23:46:32'),(7,2,1,'ADMIN','2026-12-23 23:47:15',1,'2026-12-24 00:35:57',1,'2026-12-23 23:47:15','2026-12-24 00:35:57'),(8,2,6,'MEMBER','2026-12-23 23:47:15',1,'2026-12-23 23:47:16',1,'2026-12-23 23:47:15','2026-12-23 23:47:16'),(9,1,14,'MEMBER','2026-12-23 23:57:43',4,'2026-12-24 01:05:48',1,'2026-12-23 23:57:43','2026-12-24 01:05:48'),(10,3,1,'ADMIN','2026-12-24 00:02:57',13,'2026-12-24 01:42:59',1,'2026-12-24 00:02:57','2026-12-24 01:42:59'),(11,3,14,'MEMBER','2026-12-24 00:02:57',NULL,NULL,1,'2026-12-24 00:02:57','2026-12-24 01:38:20'),(12,1,15,'MEMBER','2026-12-24 00:04:00',NULL,NULL,1,'2026-12-24 00:04:00','2026-12-24 00:04:00'),(13,4,1,'ADMIN','2026-12-24 00:41:44',8,'2026-12-24 01:27:22',1,'2026-12-24 00:41:44','2026-12-24 01:30:15'),(14,4,9,'MEMBER','2026-12-24 00:41:44',NULL,NULL,1,'2026-12-24 00:41:44','2026-12-24 01:30:15'),(15,5,1,'ADMIN','2026-12-24 01:27:21',NULL,NULL,1,'2026-12-24 01:27:21','2026-12-24 01:27:21'),(16,5,15,'MEMBER','2026-12-24 01:27:21',NULL,NULL,1,'2026-12-24 01:27:21','2026-12-24 01:27:21');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversations`
--

LOCK TABLES `conversations` WRITE;
/*!40000 ALTER TABLE `conversations` DISABLE KEYS */;
INSERT INTO `conversations` VALUES (1,'GROUP','All Technicians','all-technicians',1,'2026-12-24 00:35:45','2026-12-23 23:46:32','2026-12-24 00:35:45'),(2,'DIRECT','UAT Verified Technician',NULL,1,'2026-12-23 23:47:16','2026-12-23 23:47:15','2026-12-23 23:47:16'),(3,'DIRECT','Arun Kumar',NULL,1,'2026-12-24 01:38:20','2026-12-24 00:02:57','2026-12-24 01:38:20'),(4,'DIRECT','QB Tech QB022903',NULL,1,'2026-12-24 01:30:15','2026-12-24 00:41:44','2026-12-24 01:30:15'),(5,'DIRECT','Subi V2 Tech 053342',NULL,1,NULL,'2026-12-24 01:27:21','2026-12-24 01:27:21');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_evidence`
--

LOCK TABLES `delivery_evidence` WRITE;
/*!40000 ALTER TABLE `delivery_evidence` DISABLE KEYS */;
INSERT INTO `delivery_evidence` VALUES (1,2,2,6,'RECEIVED_PART_PHOTO','private','delivery/2/dc3b5750-0fa1-417f-a72b-d446d0b9f15d.png','recv.png','image/png',177,NULL,NULL,0,'Received in good condition QD',NULL,'2026-12-23 21:00:52','2026-12-23 21:00:52'),(2,3,3,6,'RECEIVED_PART_PHOTO','private','delivery/3/c2995b6b-a60b-4a63-b6f3-f2f1708f4487.png','qf.png','image/png',177,1,1,1,'Intact QF','2026-12-23 21:02:12','2026-12-23 21:02:11','2026-12-23 21:02:12'),(3,5,4,6,'UNBOXING_VIDEO','private','delivery/5/e0b1671c-473f-4771-9262-57a38d40ccfd.mp4','unboxing.mp4','video/mp4',54,1,1,1,'[QASIMP-061109] Unboxing video','2026-12-24 00:41:45','2026-12-24 00:41:45','2026-12-24 00:41:45'),(4,7,5,6,'RECEIVED_PART_PHOTO','private','delivery/7/51a70762-5da0-4cf0-bb5a-153bf844a8a7.png','recv.png','image/png',112,1,1,1,NULL,'2026-12-24 01:30:03','2026-12-24 01:30:03','2026-12-24 01:30:03'),(5,7,5,6,'UNBOXING_VIDEO','private','delivery/7/88084049-960d-43e7-91a9-cd440f9b0a7e.mp4','unbox.mp4','video/mp4',54,1,1,1,NULL,'2026-12-24 01:30:03','2026-12-24 01:30:03','2026-12-24 01:30:03');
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
INSERT INTO `disputes` VALUES (1,'DSP-20261224-6YHM',2,6,'DAMAGED_PART','QC outer box dent claim.',NULL,'RESOLVED_REFUND','Resolved refund after inspecting claim QD.',1,'2026-12-23 21:00:52','2026-12-23 21:00:27','2026-12-23 21:00:52',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (3,3,'QB Compressor Relay QB022903 (QB-Brand)','QB-OUR-QB022903',NULL,2,500.00,18.00,180.00,1180.00,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(4,3,'QB Blower Fan Motor QB022903 (QB-SupBrand)','QB-SUP-QB022903',NULL,1,1200.00,18.00,216.00,1416.00,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(5,4,'QB Compressor Relay QB022903 (QB-Brand)','QB-OUR-QB022903',NULL,2,500.00,18.00,180.00,1180.00,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(6,4,'QB Blower Fan Motor QB022903 (QB-SupBrand)','QB-SUP-QB022903',NULL,1,1200.00,18.00,216.00,1416.00,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(7,5,'QB Compressor Relay QB022903',NULL,NULL,1,500.00,18.00,90.00,590.00,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(8,6,'QB Compressor Relay QB022903',NULL,NULL,1,500.00,18.00,90.00,590.00,'2026-12-23 21:02:09','2026-12-23 21:02:09'),(9,7,'QB Excel Part B QB022903 (LG)','QB-XL-B-QB022903',NULL,1,1200.00,1.00,12.00,1212.00,'2026-12-24 00:13:56','2026-12-24 00:13:56'),(10,8,'QB Compressor Relay QB022903','QB-OUR-QB022903',NULL,1,500.00,18.00,90.00,590.00,'2026-12-24 00:41:30','2026-12-24 00:41:30'),(11,9,'QB Excel Part A QB022903 (Bosch)','QB-XL-A-QB022903',NULL,1,2000.00,1.00,20.00,2020.00,'2026-12-24 01:02:01','2026-12-24 01:02:01'),(12,10,'QB Compressor Relay QB022903','QB-OUR-QB022903',NULL,1,500.00,18.00,90.00,590.00,'2026-12-24 01:29:48','2026-12-24 01:29:48');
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (3,'PS-PI-20261224-00001-OAY','PROFORMA',2,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QB Tech QB022903\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9753908154\", \"address\": \"42 Anna Salai, Guindy, Chennai 600032\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',2200.00,396.00,150.00,50.00,2696.00,'UNPAID',NULL,NULL,NULL,NULL,NULL,'invoices/PROFORMA/PS-PI-20261224-00001-OAY.pdf',0,9,'2026-12-23 21:00:24','2026-12-23 21:00:25'),(4,'PS-INV-20261224-00001-UNT','FINAL',2,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QB Tech QB022903\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9753908154\", \"address\": \"42 Anna Salai, Guindy, Chennai 600032\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',2200.00,396.00,150.00,50.00,2696.00,'PAID',NULL,NULL,NULL,NULL,NULL,'invoices/FINAL/PS-INV-20261224-00001-UNT.pdf',1,1,'2026-12-23 21:00:25','2026-12-23 21:00:26'),(5,'PS-PI-20261224-00002-FDU','PROFORMA',3,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QB Tech QB022903\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9753908154\", \"address\": \"42 Anna Salai, Chennai\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',500.00,90.00,0.00,0.00,590.00,'UNPAID',NULL,NULL,NULL,NULL,NULL,'invoices/PROFORMA/PS-PI-20261224-00002-FDU.pdf',0,9,'2026-12-23 21:02:07','2026-12-23 21:02:08'),(6,'PS-INV-20261224-00002-35V','FINAL',3,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QB Tech QB022903\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9753908154\", \"address\": \"42 Anna Salai, Chennai\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',500.00,90.00,0.00,0.00,590.00,'PAID',NULL,NULL,NULL,NULL,NULL,'invoices/FINAL/PS-INV-20261224-00002-35V.pdf',1,1,'2026-12-23 21:02:09','2026-12-23 21:02:10'),(7,'PS-PI-20261224-00003-YZR','PROFORMA',4,11,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"surya\", \"email\": \"subisurya525@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"north street\", \"pincode\": \"627859\", \"workshop_name\": \"Sri Murugan Auto Spares\"}',1200.00,12.00,10.00,0.00,1222.00,'UNPAID',NULL,NULL,NULL,NULL,NULL,'invoices/PROFORMA/PS-PI-20261224-00003-YZR.pdf',0,14,'2026-12-24 00:13:56','2026-12-24 00:13:56'),(8,'PS-INV-20261224-00006-9VS','ORDER',5,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QA Tech A\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9876500001\", \"address\": \"12 QA Workshop Street, Chennai 600001\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',500.00,90.00,120.00,20.00,690.00,'SUCCESS','2026-12-24','2026-12-24','2026-12-24','DTDC Express','DTDC-QASIMP-061109','invoices/ORDER/PS-INV-20261224-00006-9VS.pdf',1,9,'2026-12-24 00:41:30','2026-12-24 00:41:55'),(9,'PS-INV-20261224-00007-1T2','ORDER',6,11,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"surya\", \"email\": \"subisurya525@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"north east street\", \"pincode\": \"627859\", \"workshop_name\": \"Sri Murugan Auto Spares\"}',2000.00,20.00,20.00,0.00,2040.00,'SUCCESS',NULL,NULL,NULL,NULL,NULL,'invoices/ORDER/PS-INV-20261224-00007-1T2.pdf',0,14,'2026-12-24 01:02:01','2026-12-24 01:38:15'),(10,'PS-INV-20261224-00008-ELA','ORDER',7,6,'2026-12-24','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Chennai\", \"name\": \"QB Tech QB022903\", \"email\": \"qb.tech.qb022903@example.test\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9753908154\", \"address\": \"42 Anna Salai, Guindy, Chennai, Chennai, Tamil Nadu, 600032\", \"pincode\": \"600032\", \"workshop_name\": \"QB Precision Motors QB022903\"}',500.00,90.00,80.00,0.00,670.00,'SUCCESS','2026-12-24','2026-12-20','2026-12-24','Professional Couriers','PC-QAB2-065938','invoices/ORDER/PS-INV-20261224-00008-ELA.pdf',1,9,'2026-12-24 01:29:48','2026-12-24 01:30:15');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_reads`
--

LOCK TABLES `message_reads` WRITE;
/*!40000 ALTER TABLE `message_reads` DISABLE KEYS */;
INSERT INTO `message_reads` VALUES (1,1,6,'2026-12-23 23:47:16'),(2,2,14,'2026-12-24 00:03:04'),(3,3,1,'2026-12-24 00:35:24'),(4,6,1,'2026-12-24 00:48:34'),(5,4,14,'2026-12-24 01:04:54');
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
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (1,2,1,NULL,'Live MySQL QA private message A','TEXT',0,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16',NULL),(2,1,1,NULL,'Welcome to All Technicians group!','TEXT',1,1,'2026-12-23 23:47:16','2026-12-23 23:47:16','2026-12-23 23:47:16',NULL),(3,1,14,NULL,'hi','TEXT',0,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15',NULL),(4,1,1,3,'hello','TEXT',0,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45',NULL),(5,4,1,NULL,'📦 Order ORD-20261224-23VEN has been SHIPPED (DTDC Express • Tracking: DTDC-QASIMP-061109). Open My Orders to watch the packing video and confirm delivery once received.','TEXT',0,NULL,NULL,'2026-12-24 00:41:44','2026-12-24 00:41:44',NULL),(6,4,9,NULL,'✅ Delivery confirmed for order ORD-20261224-23VEN. Unboxing video & review submitted. Status: DELIVERED.','TEXT',0,NULL,NULL,'2026-12-24 00:41:49','2026-12-24 00:41:49',NULL),(7,4,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261224-23VEN. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-24 00:41:54','2026-12-24 00:41:54',NULL),(8,4,1,NULL,'🎉 Order ORD-20261224-23VEN is now COMPLETED and closed. Thank you for ordering with PARTSPHERE!','TEXT',0,NULL,NULL,'2026-12-24 00:41:56','2026-12-24 00:41:56',NULL),(9,4,1,NULL,'📦 Order ORD-20261224-NGMNX has been SHIPPED (Professional Couriers • Tracking: PC-QAB2-065938). Open My Orders to watch the packing video and confirm delivery once received.','TEXT',0,NULL,NULL,'2026-12-24 01:30:01','2026-12-24 01:30:01',NULL),(10,4,9,NULL,'✅ Delivery confirmed for order ORD-20261224-NGMNX. Unboxing video & review submitted. Status: DELIVERED.','TEXT',0,NULL,NULL,'2026-12-24 01:30:08','2026-12-24 01:30:08',NULL),(11,4,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261224-NGMNX. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-24 01:30:14','2026-12-24 01:30:14',NULL),(12,4,1,NULL,'🎉 Order ORD-20261224-NGMNX is now COMPLETED and closed. Thank you for ordering with PARTSPHERE!','TEXT',0,NULL,NULL,'2026-12-24 01:30:15','2026-12-24 01:30:15',NULL),(13,3,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261224-PMJCZ. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-24 01:38:20','2026-12-24 01:38:20',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_23_100707_create_personal_access_tokens_table',1),(5,'2026_12_23_110001_add_partsphere_columns_to_users_table',1),(6,'2026_12_23_110002_create_technician_tables',1),(7,'2026_12_23_110003_create_vendor_tables',1),(8,'2026_12_23_110004_create_catalogue_tables',1),(9,'2026_12_23_110005_create_inventory_tables',1),(10,'2026_12_23_110006_create_request_and_quotation_tables',1),(11,'2026_12_23_110007_create_procurement_tables',1),(12,'2026_12_23_110008_create_order_payment_invoice_tables',1),(13,'2026_12_23_110009_create_fulfilment_and_dispute_tables',1),(14,'2026_12_23_110010_create_system_tables',1),(15,'2026_12_23_120001_create_otp_verifications_table',1),(16,'2026_12_23_130001_add_phase3_to_7_columns',2),(17,'2026_12_23_140001_add_profile_and_security_columns_to_users_table',3),(18,'2026_12_23_150001_add_otp_status_and_email_tracking_columns',4),(19,'2026_12_23_160001_upgrade_to_universal_sphere_parts',5),(20,'2026_12_23_180001_workflow_simplification_and_enhancements',6),(21,'2026_12_24_120001_create_chat_tables',7),(22,'2026_12_24_140001_simplify_order_workflow_columns',8);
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
) ENGINE=InnoDB AUTO_INCREMENT=114 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (13,6,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'LOGGED','2026-12-23 20:47:40',NULL,NULL,'2026-12-23 20:47:40','2026-12-23 20:47:40'),(14,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: UAT Verified Technician (Sphere Service Hub, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=3','{\"technician_profile_id\": 3}','LOGGED','2026-12-23 20:47:40',NULL,'2026-12-23 21:02:12','2026-12-23 20:47:40','2026-12-23 21:02:12'),(15,7,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'LOGGED','2026-12-23 20:57:42',NULL,NULL,'2026-12-23 20:57:42','2026-12-23 20:57:42'),(16,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: QA Tech QA022735 (QA Precision Motors QA022735, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=4','{\"technician_profile_id\": 4}','LOGGED','2026-12-23 20:57:42',NULL,'2026-12-23 21:02:12','2026-12-23 20:57:42','2026-12-23 21:02:12'),(17,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: QA Apex Supplier QA022735 (9516620863) submitted application SUP-2026-OSWXM.','warning','/admin/supplier-verifications?tab=PENDING&highlight=2',NULL,'LOGGED','2026-12-23 20:57:49',NULL,'2026-12-23 21:02:12','2026-12-23 20:57:49','2026-12-23 21:02:12'),(18,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: QA Rej Sup QA022735 (9424772289) submitted application SUP-2026-1CDFF.','warning','/admin/supplier-verifications?tab=PENDING&highlight=3',NULL,'LOGGED','2026-12-23 20:57:50',NULL,'2026-12-23 21:02:12','2026-12-23 20:57:50','2026-12-23 21:02:12'),(19,9,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'LOGGED','2026-12-23 20:59:07',NULL,NULL,'2026-12-23 20:59:07','2026-12-23 20:59:07'),(20,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: QB Tech QB022903 (QB Precision Motors QB022903, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=6','{\"technician_profile_id\": 6}','LOGGED','2026-12-23 20:59:07',NULL,'2026-12-23 21:02:12','2026-12-23 20:59:07','2026-12-23 21:02:12'),(21,1,'TECHNICIAN_SUBMITTED_FOR_REVIEW','Technician Ready for Verification','QB Tech QB022903 (QB Precision Motors QB022903) submitted all 5 documents for review.','warning','/admin/technicians/6','{\"technician_profile_id\": 6}','LOGGED','2026-12-23 20:59:08',NULL,'2026-12-23 21:02:12','2026-12-23 20:59:08','2026-12-23 21:02:12'),(22,9,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success','/technician/verification',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(23,11,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'LOGGED','2026-12-23 20:59:11',NULL,NULL,'2026-12-23 20:59:11','2026-12-23 20:59:11'),(24,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: QB Rej Tech QB022903 (QB Rej Workshop, Madurai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=8','{\"technician_profile_id\": 8}','LOGGED','2026-12-23 20:59:11',NULL,'2026-12-23 21:02:12','2026-12-23 20:59:11','2026-12-23 21:02:12'),(25,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: QB Apex Supplier QB022903 (9549960168) submitted application SUP-2026-NXJZV.','warning','/admin/supplier-verifications?tab=PENDING&highlight=5',NULL,'LOGGED','2026-12-23 20:59:12',NULL,'2026-12-23 21:02:12','2026-12-23 20:59:12','2026-12-23 21:02:12'),(26,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: QB Rej Sup QB022903 (9466880367) submitted application SUP-2026-QP0IL.','warning','/admin/supplier-verifications?tab=PENDING&highlight=6',NULL,'LOGGED','2026-12-23 20:59:12',NULL,'2026-12-23 21:02:12','2026-12-23 20:59:12','2026-12-23 21:02:12'),(27,11,'TECHNICIAN_REJECTED','Verification Rejected','Your verification was rejected. Reason: Incomplete workshop docs QC','danger','/technician/verification',NULL,'LOGGED','2026-12-23 21:00:22',NULL,NULL,'2026-12-23 21:00:22','2026-12-23 21:00:22'),(28,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','QB Precision Motors QB022903 submitted PR-20261224-TDDMO (Split AC 1.5 Ton).','warning','/admin/parts-requests',NULL,'LOGGED','2026-12-23 21:00:23',NULL,'2026-12-23 21:02:12','2026-12-23 21:00:22','2026-12-23 21:02:12'),(29,1,'GOODS_RECEIVED','Goods Received & Inspected','PO PO-20261224-YYZY: 2 accepted unit(s) added to warehouse stock.','success','/admin/procurement',NULL,'SKIPPED',NULL,NULL,'2026-12-23 21:02:12','2026-12-23 21:00:23','2026-12-23 21:02:12'),(30,9,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-6JSQ for PR-20261224-TDDMO is ready for review (Rs. 2696).','info','/technician/quotations',NULL,'LOGGED','2026-12-23 21:00:24',NULL,NULL,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(31,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-1UUZA confirmed. Proforma PS-PI-20261224-00001-OAY issued.','success','/admin/orders',NULL,'LOGGED','2026-12-23 21:00:25',NULL,'2026-12-23 21:02:12','2026-12-23 21:00:25','2026-12-23 21:02:12'),(32,9,'ORDER_CONFIRMED','Order Confirmed & Proforma Ready','Order ORD-20261224-1UUZA is confirmed. Please review Proforma Invoice PS-PI-20261224-00001-OAY and submit offline payment details.','success','/technician/orders',NULL,'LOGGED','2026-12-23 21:00:25',NULL,NULL,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(33,1,'PAYMENT_SUBMITTED','Payment Verification Required','QB Precision Motors QB022903 submitted UPI ref QC-UPI-QC023022 (Rs. 2696).','warning','/admin/payments',NULL,'LOGGED','2026-12-23 21:00:25',NULL,'2026-12-23 21:02:12','2026-12-23 21:00:25','2026-12-23 21:02:12'),(34,9,'PAYMENT_VERIFIED','Payment Verified & Final Invoice Ready','Payment for order ORD-20261224-1UUZA verified. Final Invoice PS-INV-20261224-00001-UNT issued.','success','/technician/orders',NULL,'LOGGED','2026-12-23 21:00:26',NULL,NULL,'2026-12-23 21:00:26','2026-12-23 21:00:26'),(35,9,'ORDER_DISPATCHED','Order Dispatched','Order ORD-20261224-1UUZA shipped via QC BlueDart. Tracking: BDQC023022.','info','/technician/deliveries',NULL,'LOGGED','2026-12-23 21:00:27',NULL,NULL,'2026-12-23 21:00:27','2026-12-23 21:00:27'),(36,1,'DISPUTE_CREATED','New Discrepancy Claim','DSP-20261224-6YHM raised by QB Precision Motors QB022903 on ORD-20261224-1UUZA.','danger','/admin/disputes',NULL,'LOGGED','2026-12-23 21:00:27',NULL,'2026-12-23 21:00:31','2026-12-23 21:00:27','2026-12-23 21:00:31'),(37,9,'DISPUTE_UPDATED','Claim DSP-20261224-6YHM Updated','Status: RESOLVED_REFUND. Note: Resolved refund after inspecting claim QD.','info','/technician/disputes',NULL,'LOGGED','2026-12-23 21:00:52',NULL,NULL,'2026-12-23 21:00:52','2026-12-23 21:00:52'),(38,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','QB Precision Motors QB022903 submitted PR-20261224-YYMM8 (Happy Path AC Unit).','warning','/admin/parts-requests',NULL,'LOGGED','2026-12-23 21:02:07',NULL,'2026-12-23 21:02:12','2026-12-23 21:02:07','2026-12-23 21:02:12'),(39,9,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-PKRJ for PR-20261224-YYMM8 is ready for review (Rs. 590).','info','/technician/quotations',NULL,'LOGGED','2026-12-23 21:02:07',NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(40,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-NFLV1 confirmed. Proforma PS-PI-20261224-00002-FDU issued.','success','/admin/orders',NULL,'LOGGED','2026-12-23 21:02:08',NULL,'2026-12-23 21:02:12','2026-12-23 21:02:08','2026-12-23 21:02:12'),(41,9,'ORDER_CONFIRMED','Order Confirmed & Proforma Ready','Order ORD-20261224-NFLV1 is confirmed. Please review Proforma Invoice PS-PI-20261224-00002-FDU and submit offline payment details.','success','/technician/orders',NULL,'LOGGED','2026-12-23 21:02:08',NULL,NULL,'2026-12-23 21:02:08','2026-12-23 21:02:08'),(42,1,'PAYMENT_SUBMITTED','Payment Verification Required','QB Precision Motors QB022903 submitted BANK_TRANSFER ref QF-UTR-QF023206 (Rs. 590).','warning','/admin/payments',NULL,'LOGGED','2026-12-23 21:02:08',NULL,'2026-12-23 21:02:12','2026-12-23 21:02:08','2026-12-23 21:02:12'),(43,9,'PAYMENT_VERIFIED','Payment Verified & Final Invoice Ready','Payment for order ORD-20261224-NFLV1 verified. Final Invoice PS-INV-20261224-00002-35V issued.','success','/technician/orders',NULL,'LOGGED','2026-12-23 21:02:10',NULL,NULL,'2026-12-23 21:02:10','2026-12-23 21:02:10'),(44,9,'ORDER_DISPATCHED','Order Dispatched','Order ORD-20261224-NFLV1 shipped via QF DTDC. Tracking: DTQF023206.','info','/technician/deliveries',NULL,'LOGGED','2026-12-23 21:02:11',NULL,NULL,'2026-12-23 21:02:11','2026-12-23 21:02:11'),(45,1,'DELIVERY_CONFIRMED','Order Delivery Confirmed','Order ORD-20261224-NFLV1 confirmed received and COMPLETED.','success','/admin/orders',NULL,'LOGGED','2026-12-23 21:02:12',NULL,'2026-12-23 21:02:12','2026-12-23 21:02:12','2026-12-23 21:02:12'),(46,12,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'SENT','2026-12-23 21:30:59',NULL,NULL,'2026-12-23 21:30:53','2026-12-23 21:30:59'),(47,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Subi QA Technician (Subi Precision Service Centre, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=9','{\"technician_profile_id\": 9}','SENT','2026-12-23 21:31:01',NULL,NULL,'2026-12-23 21:30:59','2026-12-23 21:31:01'),(48,1,'TECHNICIAN_SUBMITTED_FOR_REVIEW','Technician Ready for Verification','Subi QA Technician (Subi Precision Service Centre) submitted all 5 documents for review.','warning','/admin/technicians/9','{\"technician_profile_id\": 9}','SENT','2026-12-23 21:31:08',NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:08'),(49,12,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success','/technician/verification',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 21:31:08','2026-12-23 21:31:08'),(50,13,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'SENT','2026-12-23 21:31:20',NULL,NULL,'2026-12-23 21:31:14','2026-12-23 21:31:20'),(51,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Subi Rejection Test (Rejection Test Workshop, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=10','{\"technician_profile_id\": 10}','SENT','2026-12-23 21:31:22',NULL,NULL,'2026-12-23 21:31:20','2026-12-23 21:31:22'),(52,13,'TECHNICIAN_REJECTED','Verification Rejected','Your verification was rejected. Reason: Live SMTP QA test: uploaded proof image was unclear.','danger','/technician/verification',NULL,'SENT','2026-12-23 21:31:28',NULL,NULL,'2026-12-23 21:31:23','2026-12-23 21:31:28'),(53,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: Subi QA Parts Supplier (9699589692) submitted application SUP-2026-ZVS5X.','warning','/admin/supplier-verifications?tab=PENDING&highlight=8',NULL,'SENT','2026-12-23 21:31:37',NULL,NULL,'2026-12-23 21:31:28','2026-12-23 21:31:37'),(54,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: Subi QA Rejected Supplier (9596013752) submitted application SUP-2026-ENP7C.','warning','/admin/supplier-verifications?tab=PENDING&highlight=9',NULL,'SENT','2026-12-23 21:31:56',NULL,NULL,'2026-12-23 21:31:51','2026-12-23 21:31:56'),(55,6,'CHAT_MESSAGE','Message from PARTSPHERE Administrator','PARTSPHERE Administrator: Live MySQL QA private message A','info','/technician/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(56,6,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: Welcome to All Technicians group!','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(57,8,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: Welcome to All Technicians group!','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(58,9,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: Welcome to All Technicians group!','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(59,10,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: Welcome to All Technicians group!','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(60,12,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: Welcome to All Technicians group!','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-23 23:47:16','2026-12-23 23:47:16'),(61,14,'TECHNICIAN_REGISTERED','Registration Created','Please upload all 5 mandatory documents including your live selfie to submit your profile for Super Admin review.','info','/technician/verification',NULL,'SENT','2026-12-23 23:49:28',NULL,'2026-12-24 01:04:44','2026-12-23 23:49:23','2026-12-24 01:04:44'),(62,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Arun Kumar  Copy (Sri Murugan Auto Spares, Surandai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=11','{\"technician_profile_id\": 11}','SENT','2026-12-23 23:49:30',NULL,NULL,'2026-12-23 23:49:28','2026-12-23 23:49:30'),(63,1,'TECHNICIAN_SUBMITTED_FOR_REVIEW','Technician Ready for Verification','Arun Kumar  Copy (Sri Murugan Auto Spares) submitted all 5 documents for review.','warning','/admin/technicians/11','{\"technician_profile_id\": 11}','SENT','2026-12-23 23:50:58',NULL,NULL,'2026-12-23 23:50:54','2026-12-23 23:50:58'),(64,14,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success','/technician/verification',NULL,'SKIPPED',NULL,NULL,'2026-12-24 01:04:44','2026-12-23 23:56:25','2026-12-24 01:04:44'),(65,1,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/admin/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(66,6,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(67,8,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(68,9,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(69,10,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(70,12,'CHAT_MESSAGE','New Group Message (All Technicians)','Arun Kumar: hi','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:15','2026-12-24 00:03:15'),(71,15,'TECHNICIAN_REGISTERED','Registration Created','Your registration application has been received and is pending Super Admin verification.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:03:44','2026-12-24 00:03:44'),(72,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Subi V2 Tech 053342 (Subi V2 Motors 053342, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=12','{\"technician_profile_id\": 12}','SENT','2026-12-24 00:03:48',NULL,NULL,'2026-12-24 00:03:44','2026-12-24 00:03:48'),(73,1,'TECHNICIAN_SUBMITTED_FOR_REVIEW','Technician Ready for Verification','Subi V2 Tech 053342 (Subi V2 Motors 053342) submitted all 5 documents for review.','warning','/admin/technicians/12','{\"technician_profile_id\": 12}','SENT','2026-12-24 00:03:55',NULL,NULL,'2026-12-24 00:03:51','2026-12-24 00:03:55'),(74,15,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success',NULL,NULL,'SENT','2026-12-24 00:03:59',NULL,NULL,'2026-12-24 00:03:55','2026-12-24 00:03:59'),(75,16,'TECHNICIAN_REGISTERED','Registration Created','Your registration application has been received and is pending Super Admin verification.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:04:02','2026-12-24 00:04:02'),(76,1,'TECHNICIAN_REGISTERED','New Technician Registration','Technician: Subi V2 Rej 053342 (Rej Workshop 053342, Chennai) registered (mobile OTP: VERIFIED).','info','/admin/technician-verifications?highlight=13','{\"technician_profile_id\": 13}','SENT','2026-12-24 00:04:06',NULL,NULL,'2026-12-24 00:04:02','2026-12-24 00:04:06'),(77,16,'TECHNICIAN_REJECTED','Verification Rejected','Your verification was rejected. Reason: Documents incomplete in V2 verification test.','danger',NULL,NULL,'SENT','2026-12-24 00:04:13',NULL,NULL,'2026-12-24 00:04:09','2026-12-24 00:04:13'),(78,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Auto Spares submitted PR-20261224-4289U (Fridge).','warning','/admin/parts-requests',NULL,'SENT','2026-12-24 00:11:25',NULL,NULL,'2026-12-24 00:11:21','2026-12-24 00:11:25'),(79,14,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-TCD6 for PR-20261224-4289U is ready for review (Rs. 1222).','info','/technician/quotations',NULL,'SENT','2026-12-24 00:12:55',NULL,'2026-12-24 01:04:44','2026-12-24 00:12:51','2026-12-24 01:04:44'),(80,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-G6ZGG confirmed. Proforma PS-PI-20261224-00003-YZR issued.','success','/admin/orders',NULL,'SENT','2026-12-24 00:14:00',NULL,NULL,'2026-12-24 00:13:56','2026-12-24 00:14:00'),(81,14,'ORDER_CONFIRMED','Order Confirmed & Proforma Ready','Order ORD-20261224-G6ZGG is confirmed. Please review Proforma Invoice PS-PI-20261224-00003-YZR and submit offline payment details.','success','/technician/orders',NULL,'SENT','2026-12-24 00:14:02',NULL,'2026-12-24 01:04:44','2026-12-24 00:14:00','2026-12-24 01:04:44'),(82,6,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(83,8,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(84,9,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(85,10,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(86,12,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(87,14,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,'2026-12-24 01:04:44','2026-12-24 00:35:45','2026-12-24 01:04:44'),(88,15,'CHAT_MESSAGE','New Group Message (All Technicians)','PARTSPHERE Administrator: hello','info','/technician/chat/group',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:35:45','2026-12-24 00:35:45'),(89,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','QB Precision Motors QB022903 submitted PR-20261224-BZH7P (Split AC QASIMP-061109).','warning','/admin/parts-requests',NULL,'SENT','2026-12-24 00:41:13',NULL,NULL,'2026-12-24 00:41:09','2026-12-24 00:41:13'),(90,9,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-ZHQX for PR-20261224-BZH7P is ready for review (Rs. 690).','info','/technician/quotations',NULL,'SENT','2026-12-24 00:41:18',NULL,NULL,'2026-12-24 00:41:14','2026-12-24 00:41:18'),(91,1,'QUOTATION_REJECTED','Quotation Rejected','Technician rejected QT-20261224-R1-ZHQX. No order created.','warning','/admin/parts-requests',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:41:19','2026-12-24 00:41:19'),(92,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','QB Precision Motors QB022903 submitted PR-20261224-0PJPQ (Split AC QASIMP-061109 Order).','warning','/admin/parts-requests',NULL,'SENT','2026-12-24 00:41:23',NULL,NULL,'2026-12-24 00:41:19','2026-12-24 00:41:23'),(93,9,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-D7VJ for PR-20261224-0PJPQ is ready for review (Rs. 690).','info','/technician/quotations',NULL,'SENT','2026-12-24 00:41:28',NULL,NULL,'2026-12-24 00:41:24','2026-12-24 00:41:28'),(94,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-23VEN confirmed. Invoice PS-INV-20261224-00006-9VS generated (Payment PENDING).','success','/admin/orders/5',NULL,'SENT','2026-12-24 00:41:35',NULL,NULL,'2026-12-24 00:41:31','2026-12-24 00:41:35'),(95,9,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261224-23VEN is confirmed. Invoice PS-INV-20261224-00006-9VS is available under My Orders.','success','/technician/orders',NULL,'SENT','2026-12-24 00:41:37',NULL,NULL,'2026-12-24 00:41:35','2026-12-24 00:41:37'),(96,9,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261224-23VEN has been SHIPPED (DTDC Express • DTDC-QASIMP-061109). View packing video inside My Orders.','info','/technician/orders',NULL,'SENT','2026-12-24 00:41:44',NULL,NULL,'2026-12-24 00:41:40','2026-12-24 00:41:44'),(97,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261224-23VEN marked DELIVERED by technician. Review: [QASIMP-061109] Excellent packing and genuine relay received.','success','/admin/orders/5',NULL,'SENT','2026-12-24 00:41:49',NULL,NULL,'2026-12-24 00:41:45','2026-12-24 00:41:49'),(98,9,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261224-23VEN has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SENT','2026-12-24 00:41:54',NULL,NULL,'2026-12-24 00:41:51','2026-12-24 00:41:54'),(99,9,'ORDER_COMPLETED','Order Completed','Order ORD-20261224-23VEN has been closed and marked COMPLETED.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 00:41:56','2026-12-24 00:41:56'),(100,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan Auto Spares submitted PR-20261224-CSCNX (AC 2T).','warning','/admin/parts-requests',NULL,'SENT','2026-12-24 01:00:28',NULL,NULL,'2026-12-24 01:00:24','2026-12-24 01:00:28'),(101,14,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-L70E for PR-20261224-CSCNX is ready for review (Rs. 2040).','info','/technician/quotations',NULL,'SENT','2026-12-24 01:01:24',NULL,'2026-12-24 01:04:44','2026-12-24 01:01:20','2026-12-24 01:04:44'),(102,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-PMJCZ confirmed. Invoice PS-INV-20261224-00007-1T2 generated (Payment PENDING).','success','/admin/orders/6',NULL,'SENT','2026-12-24 01:02:06',NULL,NULL,'2026-12-24 01:02:02','2026-12-24 01:02:06'),(103,14,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261224-PMJCZ is confirmed. Invoice PS-INV-20261224-00007-1T2 is available under My Orders.','success','/technician/orders',NULL,'SENT','2026-12-24 01:02:08',NULL,'2026-12-24 01:04:44','2026-12-24 01:02:06','2026-12-24 01:04:44'),(104,1,'SUPPLIER_APPLICATION_SUBMITTED','New Supplier Registration','Supplier: Subi Surya (8525838636) submitted application SUP-2026-IWOQ2.','warning','/admin/supplier-verifications?tab=PENDING&highlight=10',NULL,'SENT','2026-12-24 01:25:12',NULL,NULL,'2026-12-24 01:25:08','2026-12-24 01:25:12'),(105,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','QB Precision Motors QB022903 submitted PR-20261224-JMV7W (AC Unit QAB2-065938).','warning','/admin/parts-requests',NULL,'SENT','2026-12-24 01:29:43',NULL,NULL,'2026-12-24 01:29:39','2026-12-24 01:29:43'),(106,9,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261224-R1-MWTD for PR-20261224-JMV7W is ready for review (Rs. 670).','info','/technician/quotations',NULL,'SENT','2026-12-24 01:29:47',NULL,NULL,'2026-12-24 01:29:43','2026-12-24 01:29:47'),(107,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261224-NGMNX confirmed. Invoice PS-INV-20261224-00008-ELA generated (Payment PENDING).','success','/admin/orders/7',NULL,'SENT','2026-12-24 01:29:52',NULL,NULL,'2026-12-24 01:29:48','2026-12-24 01:29:52'),(108,9,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261224-NGMNX is confirmed. Invoice PS-INV-20261224-00008-ELA is available under My Orders.','success','/technician/orders',NULL,'SENT','2026-12-24 01:29:54',NULL,NULL,'2026-12-24 01:29:52','2026-12-24 01:29:54'),(109,9,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261224-NGMNX has been SHIPPED (Professional Couriers • PC-QAB2-065938). View packing video inside My Orders.','info','/technician/orders',NULL,'SENT','2026-12-24 01:30:01',NULL,NULL,'2026-12-24 01:29:57','2026-12-24 01:30:01'),(110,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261224-NGMNX marked DELIVERED by technician. Review: [QAB2-065938] Good packaging and genuine part.','success','/admin/orders/7',NULL,'SENT','2026-12-24 01:30:08',NULL,NULL,'2026-12-24 01:30:04','2026-12-24 01:30:08'),(111,9,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261224-NGMNX has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SENT','2026-12-24 01:30:14',NULL,NULL,'2026-12-24 01:30:10','2026-12-24 01:30:14'),(112,9,'ORDER_COMPLETED','Order Completed','Order ORD-20261224-NGMNX has been closed and marked COMPLETED.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-24 01:30:15','2026-12-24 01:30:15'),(113,14,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261224-PMJCZ has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SENT','2026-12-24 01:38:19',NULL,NULL,'2026-12-24 01:38:15','2026-12-24 01:38:19');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (2,2,3,'QB Compressor Relay QB022903','QB-Brand','QB-OUR-QB022903',2,2,500.00,18.00,180.00,1180.00,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(3,2,4,'QB Blower Fan Motor QB022903','QB-SupBrand','QB-SUP-QB022903',1,1,1200.00,18.00,216.00,1416.00,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(4,3,3,'QB Compressor Relay QB022903',NULL,NULL,1,1,500.00,18.00,90.00,590.00,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(5,4,7,'QB Excel Part B QB022903','LG','QB-XL-B-QB022903',1,1,1200.00,1.00,12.00,1212.00,'2026-12-24 00:13:56','2026-12-24 00:13:56'),(6,5,3,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',1,1,500.00,18.00,90.00,590.00,'2026-12-24 00:41:30','2026-12-24 00:41:30'),(7,6,6,'QB Excel Part A QB022903','Bosch','QB-XL-A-QB022903',1,1,2000.00,1.00,20.00,2020.00,'2026-12-24 01:02:01','2026-12-24 01:02:01'),(8,7,3,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',1,1,500.00,18.00,90.00,590.00,'2026-12-24 01:29:48','2026-12-24 01:29:48');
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (2,'ORD-20261224-1UUZA',2,2,6,2200.00,396.00,150.00,50.00,2696.00,'42 Anna Salai, Guindy, Chennai 600032','QB Tech QB022903','9753908154','DISPUTED','SUCCESS','2026-12-23 21:00:24',NULL,'2026-12-23 21:00:25','2026-12-23 21:00:25',NULL,'2026-12-23 21:00:27',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-23 21:00:24','2026-12-23 21:00:27',NULL),(3,'ORD-20261224-NFLV1',3,3,6,500.00,90.00,0.00,0.00,590.00,'42 Anna Salai, Chennai','QB Tech QB022903','9753908154','COMPLETED','SUCCESS','2026-12-23 21:02:07',NULL,'2026-12-23 21:02:09','2026-12-23 21:02:09',NULL,'2026-12-23 21:02:11',NULL,'2026-12-23 21:02:12',NULL,'2026-12-23 21:02:12',NULL,NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:12',NULL),(4,'ORD-20261224-G6ZGG',4,4,11,1200.00,12.00,10.00,0.00,1222.00,'north street','surya','9080280818','PAYMENT_PENDING','PENDING','2026-12-24 00:13:56',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-24 00:13:56','2026-12-24 00:13:56',NULL),(5,'ORD-20261224-23VEN',6,6,6,500.00,90.00,120.00,20.00,690.00,'12 QA Workshop Street, Chennai 600001','QA Tech A','9876500001','COMPLETED','SUCCESS','2026-12-24 00:41:29','2026-12-24 00:41:38','2026-12-24 00:41:50','2026-12-24 00:41:50',1,'2026-12-24 00:41:39','2026-12-24 00:41:39','2026-12-24 00:41:45','[QASIMP-061109] Excellent packing and genuine relay received.','2026-12-24 00:41:55',1,NULL,NULL,'2026-12-24 00:41:29','2026-12-24 00:41:55',NULL),(6,'ORD-20261224-PMJCZ',7,7,11,2000.00,20.00,20.00,0.00,2040.00,'north east street','surya','9080280818','CONFIRMED','SUCCESS','2026-12-24 01:02:01',NULL,'2026-12-24 01:38:15','2026-12-24 01:38:15',1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-24 01:02:01','2026-12-24 01:38:15',NULL),(7,'ORD-20261224-NGMNX',8,8,6,500.00,90.00,80.00,0.00,670.00,'42 Anna Salai, Guindy, Chennai, Chennai, Tamil Nadu, 600032','QB Tech QB022903','9753908154','COMPLETED','SUCCESS','2026-12-24 01:29:48','2026-12-24 01:29:54','2026-12-24 01:30:09','2026-12-24 01:30:09',1,'2026-12-20 01:29:57','2026-12-20 01:29:57','2026-12-24 01:30:03','[QAB2-065938] Good packaging and genuine part.','2026-12-24 01:30:15',1,NULL,NULL,'2026-12-24 01:29:48','2026-12-24 01:30:15',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_verifications`
--

LOCK TABLES `otp_verifications` WRITE;
/*!40000 ALTER TABLE `otp_verifications` DISABLE KEYS */;
INSERT INTO `otp_verifications` VALUES (1,'9876501234','TECHNICIAN_REGISTRATION','$2y$12$bYHCiqPBfMg06S/dAiU0yuMjCumVACdn8OUrLe2thEJTy4I6Thp86','2026-12-23 20:52:37',1,5,'2026-12-23 20:47:53','2026-12-23 20:47:39','$2y$12$LXG67XFsmVIa0OnJ1WbUautbYx7X5xp.C54fBEYEQetZCG4WbTc9a','2026-12-23 21:17:39','2026-12-23 20:47:39','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.10','2026-12-23 20:47:38','2026-12-23 20:47:39'),(2,'9796876388','TECHNICIAN_REGISTRATION','$2y$12$2ECuqzZCacNTzFqSOLFsR.voHS23bq2qG5Zmb5fQ0Ka8YpP3jmgRG','2026-12-23 21:02:39',1,5,'2026-12-23 20:57:54','2026-12-23 20:57:40','$2y$12$azOT6qkz9o7eIxntz74iF.tk/c7S5AVIoUILCkdGKCx/gW4p7ChPC','2026-12-23 21:27:40','2026-12-23 20:57:41','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 20:57:39','2026-12-23 20:57:41'),(3,'9753908154','TECHNICIAN_REGISTRATION','$2y$12$SN/JZorfq457BGgnkE0Cm.UbNFVsG41pyRtfhqH4phKkIiI3/8rFC','2026-12-23 21:04:05',1,5,'2026-12-23 20:59:20','2026-12-23 20:59:06','$2y$12$R3pk2WtGNE3A0jtZn9/b..9FtUtGJ7o8t8jpu4.KcTEqcYA7dw6xO','2026-12-23 21:29:06','2026-12-23 20:59:07','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 20:59:05','2026-12-23 20:59:07'),(4,'9638313050','TECHNICIAN_REGISTRATION','$2y$12$H4CyvjY/x6oSfrCcHMPkX.4tv2P/TVjFEUtFew9HPmzv9u/nC6bU2','2026-12-23 21:04:10',0,5,'2026-12-23 20:59:25','2026-12-23 20:59:10','$2y$12$O/KeZh/2K325A86/PZYk5OYKjhz0oDjkgZ1CdJkFp7XNvYMDOg.9C','2026-12-23 21:29:10','2026-12-23 20:59:11','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 20:59:10','2026-12-23 20:59:11'),(5,'9827561383','TECHNICIAN_REGISTRATION','$2y$12$BxYSPi3xt0xWVZK6afSwr.lklDrg9VcDzrxFFx8KYmh7LMFbfG9Si','2026-12-23 21:35:52',0,5,'2026-12-23 21:31:07','2026-12-23 21:30:53','$2y$12$dS2rkBmIyjYuHDX7z9OOSeDYYTfKtdiMmYcVpdt/xGJAWeQfWPm4K','2026-12-23 22:00:53','2026-12-23 21:30:53','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 21:30:52','2026-12-23 21:30:53'),(6,'9757760099','TECHNICIAN_REGISTRATION','$2y$12$sFr2IFt6.QvnlGol4AbEVuzkeDa7v6WHseoG2ye6RJtGeoCMRrlMS','2026-12-23 21:36:13',0,5,'2026-12-23 21:31:28','2026-12-23 21:31:13','$2y$12$JazQmXVUPxECiOKWJNB7puz3RXTlAEtGzbVlpQDgZXJD0hBSIkPp6','2026-12-23 22:01:13','2026-12-23 21:31:14','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 21:31:13','2026-12-23 21:31:14'),(7,'9080280818','TECHNICIAN_REGISTRATION','$2y$12$UDo3JBzGkynaP9H/YJ5ObeCO2TjXK.2UzZh5vtDBAkYBPHAyh7Ry6','2026-12-23 23:48:56',0,5,'2026-12-23 23:44:11','2026-12-23 23:44:05','$2y$12$.yQqOmtt40TI7rYv4XhtL.8547ff7PQi5OB/kzrTvr6r3X5D7nRPq','2026-12-24 00:14:05','2026-12-23 23:49:23','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-23 23:43:56','2026-12-23 23:49:23'),(8,'9856482451','TECHNICIAN_REGISTRATION','$2y$12$lRyxEOTjCBvluHsCINh3/uERsF.nvD79ga.sL9TcI//MCebXAu386','2026-12-24 00:08:42',0,5,'2026-12-24 00:03:57','2026-12-24 00:03:43','$2y$12$h3cdmNG3xYvGAzAyU6jarOUkMP7WuC6I16uSVseKwGlzAWggjz9Qq','2026-12-24 00:33:43','2026-12-24 00:03:43','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-24 00:03:42','2026-12-24 00:03:43'),(9,'9759329229','TECHNICIAN_REGISTRATION','$2y$12$8kGh9ESL1yQ75MuyLxfAYORKe8WjkXKZTeL5Us2EIcU4ep2UqjBUW','2026-12-24 00:09:01',0,5,'2026-12-24 00:04:16','2026-12-24 00:04:01','$2y$12$j848HAP90tSCaFxSGOSLCel4LbQAQit7ZLhgmaDx3r7bSKCyeIKLu','2026-12-24 00:34:01','2026-12-24 00:04:02','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-24 00:04:01','2026-12-24 00:04:02');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packing_evidence`
--

LOCK TABLES `packing_evidence` WRITE;
/*!40000 ALTER TABLE `packing_evidence` DISABLE KEYS */;
INSERT INTO `packing_evidence` VALUES (1,2,2,1,1,1,1,'PACKAGE_PHOTO','private','packing/2/efc23f31-41d5-406b-b12f-a8f289bf107b.png','pack.png','image/png',177,'UPLOAD','Packed securely QC',1,'2026-12-23 21:00:26','2026-12-23 21:00:27'),(2,5,4,1,0,1,0,'PACKING_VIDEO','private','packing/5/3ed0c650-596b-4424-b1a8-75f0c135a2b5.mp4','packing.mp4','video/mp4',54,'UPLOAD','[QASIMP-061109] Packing video',1,'2026-12-24 00:41:38','2026-12-24 00:41:39'),(3,7,5,0,0,0,0,'PACKAGE_PHOTO','private','packing/7/2066761e-4ef7-4d0f-8695-7ee7ca3bb235.png','photo.png','image/png',112,'UPLOAD',NULL,1,'2026-12-24 01:29:54','2026-12-24 01:29:57'),(5,7,5,0,0,0,0,'PACKING_VIDEO','private','packing/7/662a086a-45ca-44bd-a849-0819038641a3.mp4','pack2.mp4','video/mp4',54,'UPLOAD',NULL,1,'2026-12-24 01:29:56','2026-12-24 01:29:57');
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
) ENGINE=InnoDB AUTO_INCREMENT=64 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `part_categories`
--

LOCK TABLES `part_categories` WRITE;
/*!40000 ALTER TABLE `part_categories` DISABLE KEYS */;
INSERT INTO `part_categories` VALUES (1,NULL,'Engine & Timing','engine-timing','8409',28.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(2,9,'Braking System','braking-system','870830',28.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 10:24:09',NULL),(3,9,'Suspension & Steering','suspension-steering','870880',28.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 10:24:09',NULL),(4,NULL,'Transmission & Clutch','transmission-clutch','870893',28.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(5,NULL,'Electrical & Sensors','electrical-sensors','8511',18.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(6,NULL,'Filters & Fluids','filters-fluids','842123',18.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(7,NULL,'Cooling & HVAC','cooling-hvac','870891',28.00,NULL,1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(8,NULL,'Body & Lighting','body-lighting','851220',28.00,NULL,0,'2026-12-23 04:50:44','2026-12-24 01:28:09',NULL),(9,NULL,'Vehicles','vehicles',NULL,0.00,NULL,1,'2026-12-23 10:22:39','2026-12-23 10:22:39',NULL),(10,9,'Car Spare Parts','vehicles-car-spare-parts',NULL,0.00,NULL,1,'2026-12-23 10:22:39','2026-12-23 10:22:39',NULL),(11,9,'Bike & Scooter Parts','vehicles-bike-scooter-parts',NULL,0.00,NULL,1,'2026-12-23 10:22:39','2026-12-23 10:22:39',NULL),(12,9,'Commercial Vehicle Parts','vehicles-commercial-vehicle-parts',NULL,0.00,NULL,1,'2026-12-23 10:22:39','2026-12-23 10:22:39',NULL),(13,9,'Engine Components','vehicles-engine-components',NULL,0.00,NULL,1,'2026-12-23 10:22:39','2026-12-23 10:22:39',NULL),(15,9,'Electrical & Ignition','vehicles-electrical-ignition',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(16,9,'Filters & Belts','vehicles-filters-belts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(17,NULL,'Home Appliances','home-appliances',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(18,17,'Air Conditioner (AC)','home-appliances-air-conditioner-ac',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(19,17,'Refrigerator','home-appliances-refrigerator',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(20,17,'Washing Machine','home-appliances-washing-machine',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(21,17,'Microwave & Oven','home-appliances-microwave-oven',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(22,17,'Water Purifier (RO)','home-appliances-water-purifier-ro',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(23,17,'Geyser & Water Heater','home-appliances-geyser-water-heater',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(24,17,'Mixer & Kitchen Appliances','home-appliances-mixer-kitchen-appliances',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(25,17,'Ceiling & Exhaust Fans','home-appliances-ceiling-exhaust-fans',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(26,NULL,'Electronics','electronics',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(27,26,'PCB & Control Boards','electronics-pcb-control-boards',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(28,26,'Power Supply & Adapters','electronics-power-supply-adapters',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(29,26,'Sensors & Thermostats','electronics-sensors-thermostats',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(30,26,'Displays & Panels','electronics-displays-panels',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(31,26,'Motors & Actuators','electronics-motors-actuators',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(32,26,'Connectors & Wiring','electronics-connectors-wiring',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(33,NULL,'Industrial Equipment','industrial-equipment',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(34,33,'Bearings & Seals','industrial-equipment-bearings-seals',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(35,33,'Hydraulic & Pneumatic Parts','industrial-equipment-hydraulic-pneumatic-parts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(36,33,'Compressors & Pumps','industrial-equipment-compressors-pumps',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(37,33,'Conveyor & Drive Belts','industrial-equipment-conveyor-drive-belts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(38,33,'Valves & Gauges','industrial-equipment-valves-gauges',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(39,33,'PLC & Automation Parts','industrial-equipment-plc-automation-parts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(40,NULL,'Electrical Items','electrical-items',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(41,40,'Switches & Sockets','electrical-items-switches-sockets',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(42,40,'MCB & Circuit Breakers','electrical-items-mcb-circuit-breakers',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(43,40,'Cables & Wires','electrical-items-cables-wires',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(44,40,'Capacitors & Relays','electrical-items-capacitors-relays',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(45,40,'Transformers & Stabilizers','electrical-items-transformers-stabilizers',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(46,40,'LED Drivers & Lighting','electrical-items-led-drivers-lighting',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(47,NULL,'Plumbing','plumbing',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(48,47,'Pipes & Fittings','plumbing-pipes-fittings',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(49,47,'Taps & Faucets','plumbing-taps-faucets',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(50,47,'Ball Valves & Check Valves','plumbing-ball-valves-check-valves',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(51,47,'Submersible & Pressure Pumps','plumbing-submersible-pressure-pumps',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(52,47,'Drainage & Seals','plumbing-drainage-seals',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(53,47,'Bath & Sanitary Parts','plumbing-bath-sanitary-parts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(54,NULL,'Power Tools & Machinery','power-tools-machinery',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(55,54,'Drill & Grinder Parts','power-tools-machinery-drill-grinder-parts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(56,54,'Armatures & Carbon Brushes','power-tools-machinery-armatures-carbon-brushes',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(57,54,'Blades & Bits','power-tools-machinery-blades-bits',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(58,54,'Generator Parts','power-tools-machinery-generator-parts',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(59,54,'Welding Accessories','power-tools-machinery-welding-accessories',NULL,0.00,NULL,1,'2026-12-23 10:24:09','2026-12-23 10:24:09',NULL),(60,NULL,'QA Test Category QA022735','qa-test-category-qa022735-xrob',NULL,0.00,'QA test category',1,'2026-12-23 20:57:50','2026-12-23 20:57:51',NULL),(61,60,'QA Sub Part QA022735','qa-test-category-qa022735-qa-sub-part-qa022735-rfgh',NULL,0.00,NULL,1,'2026-12-23 20:57:50','2026-12-23 20:57:50',NULL),(62,NULL,'QB Category QB022903','qb-category-qb022903-txym',NULL,0.00,'QB test',1,'2026-12-23 20:59:12','2026-12-23 20:59:13',NULL),(63,62,'QB Subcat QB022903','qb-category-qb022903-qb-subcat-qb022903-90ua',NULL,0.00,NULL,1,'2026-12-23 20:59:12','2026-12-23 20:59:12',NULL);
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
  `min_stock_alert` int unsigned NOT NULL DEFAULT '0',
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts`
--

LOCK TABLES `parts` WRITE;
/*!40000 ALTER TABLE `parts` DISABLE KEYS */;
INSERT INTO `parts` VALUES (3,62,'QB Category QB022903',63,'QB Subcat QB022903','QB Compressor Relay QB022903','QB-Brand','QB-OUR-QB022903','Split AC 1.5T',NULL,NULL,NULL,18.00,'NEW','Piece',500.00,320.00,NULL,'OUR_STOCK',3,'IN_STOCK',NULL,NULL,'Universal QB test OUR_STOCK relay component.','sphere-parts/19e8ff19-fe86-4e44-97e0-5adee26f1e5a.png','[{\"id\": \"72951822-44bd-4633-b8cb-1ebf1f10543e\", \"file_path\": \"sphere-parts/19e8ff19-fe86-4e44-97e0-5adee26f1e5a.png\", \"file_size\": 177, \"mime_type\": \"image/png\", \"is_primary\": true, \"original_name\": \"our1.png\"}, {\"id\": \"b62e7060-4b2e-473b-b1fb-750b14817ec2\", \"file_path\": \"sphere-parts/e5028cd1-7bc0-45a4-8b2b-8bfb73821aac.png\", \"file_size\": 177, \"mime_type\": \"image/png\", \"is_primary\": false, \"original_name\": \"our2.png\"}]',1,0,'2026-12-23 20:59:13','2026-12-23 20:59:15',NULL),(4,62,'QB Category QB022903',63,'QB Subcat QB022903','QB Blower Fan Motor QB022903','QB-SupBrand','QB-SUP-QB022903',NULL,NULL,NULL,NULL,18.00,'OEM_NEW','Piece',1200.00,850.00,5,'SUPPLIER_STOCK',2,'IN_STOCK',NULL,NULL,'Supplier A owned fan motor.','sphere-parts/2b78430c-1d0f-4c2b-91f4-3a2f52c95229.png','[{\"id\": \"2e67e1d1-47b7-42b9-9e30-f6560a7097d0\", \"file_path\": \"sphere-parts/2b78430c-1d0f-4c2b-91f4-3a2f52c95229.png\", \"file_size\": 177, \"mime_type\": \"image/png\", \"is_primary\": true, \"original_name\": \"sup1.png\"}]',1,0,'2026-12-23 20:59:13','2026-12-23 20:59:13',NULL),(5,62,'QB Category QB022903',63,'QB Subcat QB022903','QB Blower Fan Motor QB022903','QB-SupBrand','QB-SUP2-QB022903',NULL,NULL,NULL,NULL,0.00,'OEM_NEW','Piece',1250.00,900.00,7,'SUPPLIER_STOCK',0,'IN_STOCK',NULL,NULL,'Supplier B owned fan motor same name.','sphere-parts/4a99b7ed-807f-447e-86bf-0e91daee2b10.png','[{\"id\": \"12dde1ee-3c16-4198-a80c-1a6adc6b706a\", \"file_path\": \"sphere-parts/4a99b7ed-807f-447e-86bf-0e91daee2b10.png\", \"file_size\": 177, \"mime_type\": \"image/png\", \"is_primary\": true, \"original_name\": \"sup2.png\"}]',1,0,'2026-12-23 20:59:14','2026-12-23 20:59:14',NULL),(6,62,'QB Category QB022903',63,'QB Subcat QB022903','QB Excel Part A QB022903','Bosch','QB-XL-A-QB022903','AC 2T',NULL,NULL,NULL,18.00,'NEW','Piece',750.00,500.00,NULL,'OUR_STOCK',2,'IN_STOCK',NULL,NULL,'Valid Excel OUR_STOCK',NULL,NULL,1,0,'2026-12-23 20:59:15','2026-12-23 20:59:15',NULL),(7,62,'QB Category QB022903',63,'QB Subcat QB022903','QB Excel Part B QB022903','LG','QB-XL-B-QB022903','Fridge',NULL,NULL,NULL,18.00,'NEW','Piece',980.00,700.00,5,'SUPPLIER_STOCK',1,'IN_STOCK',NULL,NULL,'Valid Excel SUPPLIER_STOCK',NULL,NULL,1,0,'2026-12-23 20:59:15','2026-12-23 20:59:15',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_request_items`
--

LOCK TABLES `parts_request_items` WRITE;
/*!40000 ALTER TABLE `parts_request_items` DISABLE KEYS */;
INSERT INTO `parts_request_items` VALUES (2,2,NULL,'Split AC 1.5 Ton','QB Category QB022903','QB Subcat QB022903',NULL,3,0,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',2,NULL,'NEW','OUR_STOCK relay requested in QC.','[{\"id\": \"835f3789-047e-4b3a-876e-55df376e34e4\", \"file_path\": \"requests/2/21662f88-12c3-4498-aeb5-097407c19cbb.png\", \"mime_type\": \"image/png\", \"photo_type\": \"reference_image\", \"original_name\": \"ref.png\"}]',0,'2026-12-23 21:00:22','2026-12-23 21:00:52'),(3,2,NULL,'Split AC 1.5 Ton','QB Category QB022903','QB Subcat QB022903',NULL,4,0,'QB Blower Fan Motor QB022903',NULL,'QB-SUP-QB022903',1,NULL,'OEM_NEW','SUPPLIER_STOCK blower fan requested in QC.',NULL,0,'2026-12-23 21:00:22','2026-12-23 21:00:22'),(4,2,NULL,'Split AC 1.5 Ton','QB Category QB022903','QB Subcat QB022903',NULL,NULL,1,'QC Manual Bracket QC023022',NULL,NULL,1,NULL,'ANY','Custom manual bracket not in catalogue.',NULL,0,'2026-12-23 21:00:22','2026-12-23 21:00:22'),(5,3,NULL,'Happy Path AC Unit','QB Category QB022903','QB Subcat QB022903',NULL,3,0,'QB Compressor Relay QB022903',NULL,NULL,1,NULL,'NEW','Happy path confirm delivery test',NULL,0,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(6,4,NULL,'Fridge','QB Category QB022903','QB Subcat QB022903','Fridge',7,0,'QB Excel Part B QB022903','LG','QB-XL-B-QB022903',1,NULL,'ANY','nothing','[{\"id\": \"001b0793-ca50-444d-8232-b67e8afa5256\", \"file_path\": \"requests/4/497b968c-b05a-497d-81ce-c20905b159d6.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"Mattu_pongal_Kolam.jpg\"}]',0,'2026-12-24 00:11:21','2026-12-24 00:11:26'),(7,5,NULL,'Split AC QASIMP-061109','QB Category QB022903','QB Subcat QB022903',NULL,3,0,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',1,NULL,'ANY','[QASIMP-061109] Relay issue',NULL,0,'2026-12-24 00:41:09','2026-12-24 00:41:09'),(8,6,NULL,'Split AC QASIMP-061109 Order','QB Category QB022903','QB Subcat QB022903',NULL,3,0,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',1,NULL,'ANY','[QASIMP-061109] Relay replacement',NULL,0,'2026-12-24 00:41:19','2026-12-24 00:41:19'),(9,7,NULL,'AC 2T','QB Category QB022903','QB Subcat QB022903','AC 2T',6,0,'QB Excel Part A QB022903','Bosch','QB-XL-A-QB022903',1,0.00,'ANY','nothing','[{\"id\": \"07a7bdda-b0b8-4d45-acca-77a5f0915319\", \"file_path\": \"requests/7/de89475e-f8a8-4e2b-abcd-ba5407fc013c.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"Happy_Pongal_Social_Media_Post_Design_for_Festive_Celebrations.jpg\"}]',0,'2026-12-24 01:00:24','2026-12-24 01:00:29'),(10,8,NULL,'AC Unit QAB2-065938','QB Category QB022903','QB Subcat QB022903',NULL,3,0,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',1,NULL,'ANY','[QAB2-065938] relay auto-fill test',NULL,0,'2026-12-24 01:29:39','2026-12-24 01:29:39');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_requests`
--

LOCK TABLES `parts_requests` WRITE;
/*!40000 ALTER TABLE `parts_requests` DISABLE KEYS */;
INSERT INTO `parts_requests` VALUES (2,'PR-20261224-TDDMO',6,'Split AC 1.5 Ton','QB Category QB022903','QB Subcat QB022903',NULL,NULL,NULL,NULL,NULL,'Split AC 1.5 Ton','General',NULL,NULL,NULL,NULL,'HIGH',3500.00,'Urgent QC dispatch','42 Anna Salai, Guindy, Chennai 600032','QB Tech QB022903','9753908154','ACCEPTED',NULL,NULL,NULL,'2026-12-23 21:00:22','2026-12-23 21:00:24',NULL),(3,'PR-20261224-YYMM8',6,'Happy Path AC Unit','QB Category QB022903','QB Subcat QB022903',NULL,NULL,NULL,NULL,NULL,'Happy Path AC Unit','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'42 Anna Salai, Chennai','QB Tech QB022903','9753908154','ACCEPTED',NULL,NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:07',NULL),(4,'PR-20261224-4289U',11,'Fridge','QB Category QB022903','QB Subcat QB022903','LG','Fridge',NULL,NULL,NULL,'LG','Fridge',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'north street','surya','9080280818','ACCEPTED',NULL,NULL,NULL,'2026-12-24 00:11:21','2026-12-24 00:13:56',NULL),(5,'PR-20261224-BZH7P',6,'Split AC QASIMP-061109','QB Category QB022903','QB Subcat QB022903',NULL,NULL,NULL,NULL,NULL,'Split AC QASIMP-061109','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,'[QASIMP-061109] Relay failure test for reject flow','12 QA Workshop Street, Chennai 600001','QA Tech A','9876500001','QUOTATION_REJECTED',NULL,NULL,NULL,'2026-12-24 00:41:09','2026-12-24 00:41:19',NULL),(6,'PR-20261224-0PJPQ',6,'Split AC QASIMP-061109 Order','QB Category QB022903','QB Subcat QB022903',NULL,NULL,NULL,NULL,NULL,'Split AC QASIMP-061109 Order','General',NULL,NULL,NULL,NULL,'HIGH',NULL,'[QASIMP-061109] Relay order lifecycle test','12 QA Workshop Street, Chennai 600001','QA Tech A','9876500001','ACCEPTED',NULL,NULL,NULL,'2026-12-24 00:41:19','2026-12-24 00:41:30',NULL),(7,'PR-20261224-CSCNX',11,'AC 2T','QB Category QB022903','QB Subcat QB022903','Bosch','AC 2T',NULL,NULL,NULL,'Bosch','AC 2T',NULL,NULL,NULL,NULL,'NORMAL',0.00,NULL,'north east street','surya','9080280818','ACCEPTED',NULL,NULL,NULL,'2026-12-24 01:00:24','2026-12-24 01:02:01',NULL),(8,'PR-20261224-JMV7W',6,'AC Unit QAB2-065938','QB Category QB022903','QB Subcat QB022903',NULL,NULL,NULL,NULL,NULL,'AC Unit QAB2-065938','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,'[QAB2-065938] auto snapshot test','42 Anna Salai, Guindy, Chennai, Chennai, Tamil Nadu, 600032','QB Tech QB022903','9753908154','ACCEPTED',NULL,NULL,NULL,'2026-12-24 01:29:39','2026-12-24 01:29:48',NULL);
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
INSERT INTO `payment_verifications` VALUES (2,2,'SUBMITTED','VERIFIED','HDFC-UTR-QC023022','Matched QC',1,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(3,3,'SUBMITTED','VERIFIED','BANK-QF023206',NULL,1,'2026-12-23 21:02:09','2026-12-23 21:02:09');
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
INSERT INTO `payments` VALUES (2,2,6,'UPI','QC-UPI-QC023022','2026-12-24',2696.00,'payments/2/0d30bbad-0510-4518-8c83-704ecb9f869c.png','VERIFIED',NULL,'Matched QC','2026-12-23 21:00:25',1,'2026-12-23 21:00:25','2026-12-23 21:00:25'),(3,3,6,'BANK_TRANSFER','QF-UTR-QF023206','2026-12-24',590.00,NULL,'VERIFIED',NULL,NULL,'2026-12-23 21:02:09',1,'2026-12-23 21:02:08','2026-12-23 21:02:09');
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
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (12,'App\\Models\\User',6,'partsphere-web','da39113f0ee4608e59cee26debf944597623803230db7b0442179e7d45073fb7','[\"technician:*\"]','2026-12-23 20:47:40',NULL,'2026-12-23 20:47:40','2026-12-23 20:47:40'),(14,'App\\Models\\User',7,'partsphere-web','c3f01a73fd85c72a7475a8293976f7f1c3fb88c0d9cb3cec8b1ca7cd6d2dae2a','[\"technician:*\"]','2026-12-23 20:57:46',NULL,'2026-12-23 20:57:42','2026-12-23 20:57:46'),(15,'App\\Models\\User',8,'partsphere-web','7f49432effad053d3f75241e140772c65bdac9d1e5dad797af883dcfaccf55c0','[\"technician:*\"]',NULL,NULL,'2026-12-23 20:57:48','2026-12-23 20:57:48'),(19,'App\\Models\\User',11,'partsphere-web','3b47f4e18c21dd3a9dcede3e05936db96a79e1a40c6e0fd0f43f68c488a64567','[\"technician:*\"]',NULL,NULL,'2026-12-23 20:59:11','2026-12-23 20:59:11'),(32,'App\\Models\\User',13,'partsphere-web','f723d06ef6086dcd3fdd345ea1c4c2ecef7c2b5071135f7eee88a26a875ac1a6','[\"technician:*\"]',NULL,NULL,'2026-12-23 21:31:14','2026-12-23 21:31:14'),(37,'App\\Models\\User',14,'partsphere-web','d1c7fa5da3290e8a0d1b65fd0881e638d71999daeb4378a508760a0bf3387e1c','[\"technician:*\"]','2026-12-24 02:09:44',NULL,'2026-12-23 23:49:23','2026-12-24 02:09:44');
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
INSERT INTO `purchase_order_items` VALUES (2,2,3,2,2,2,310.00,18.00,731.60,NULL,'2026-12-23 21:00:23','2026-12-23 21:00:23');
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
INSERT INTO `purchase_orders` VALUES (2,'PO-20261224-YYZY',5,2,620.00,111.60,731.60,'INSPECTED',NULL,'2026-12-24',NULL,'2026-12-24','All 2 relays inspected OK in QC','QC PO',1,1,'2026-12-23 21:00:23','2026-12-23 21:00:23',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES (2,2,NULL,3,'QB Compressor Relay QB022903','QB-Brand','QB-OUR-QB022903','Split AC 1.5T',NULL,2,500.00,18.00,180.00,1180.00,'WAREHOUSE','2026-12-23 21:00:24','2026-12-23 21:00:24'),(3,2,NULL,4,'QB Blower Fan Motor QB022903','QB-SupBrand','QB-SUP-QB022903','Universal Blower',NULL,1,1200.00,18.00,216.00,1416.00,'WAREHOUSE','2026-12-23 21:00:24','2026-12-23 21:00:24'),(4,3,NULL,3,'QB Compressor Relay QB022903',NULL,NULL,NULL,NULL,1,500.00,18.00,90.00,590.00,'WAREHOUSE','2026-12-23 21:02:07','2026-12-23 21:02:07'),(5,4,6,7,'QB Excel Part B QB022903','LG','QB-XL-B-QB022903',NULL,NULL,1,1200.00,1.00,12.00,1212.00,'WAREHOUSE','2026-12-24 00:12:51','2026-12-24 00:12:51'),(6,5,7,3,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',NULL,NULL,1,500.00,18.00,90.00,590.00,'WAREHOUSE','2026-12-24 00:41:14','2026-12-24 00:41:14'),(7,6,8,3,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',NULL,NULL,1,500.00,18.00,90.00,590.00,'WAREHOUSE','2026-12-24 00:41:24','2026-12-24 00:41:24'),(8,7,9,6,'QB Excel Part A QB022903','Bosch','QB-XL-A-QB022903',NULL,NULL,1,2000.00,1.00,20.00,2020.00,'WAREHOUSE','2026-12-24 01:01:20','2026-12-24 01:01:20'),(9,8,10,3,'QB Compressor Relay QB022903',NULL,'QB-OUR-QB022903',NULL,NULL,1,500.00,18.00,90.00,590.00,'WAREHOUSE','2026-12-24 01:29:43','2026-12-24 01:29:43');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES (2,'QT-20261224-R1-6JSQ',2,6,1,NULL,2200.00,396.00,150.00,50.00,2696.00,'2026-12-31','ACCEPTED',NULL,'QC quotation covering OUR_STOCK + SUPPLIER_STOCK',NULL,'2026-12-23 21:00:24','2026-12-23 21:00:24',1,'2026-12-23 21:00:24','2026-12-23 21:00:24',NULL),(3,'QT-20261224-R1-PKRJ',3,6,1,NULL,500.00,90.00,0.00,0.00,590.00,'2026-12-31','ACCEPTED',NULL,NULL,NULL,'2026-12-23 21:02:07','2026-12-23 21:02:07',1,'2026-12-23 21:02:07','2026-12-23 21:02:07',NULL),(4,'QT-20261224-R1-TCD6',4,11,1,NULL,1200.00,12.00,10.00,0.00,1222.00,'2026-12-31','ACCEPTED',NULL,NULL,NULL,'2026-12-24 00:12:51','2026-12-24 00:13:56',1,'2026-12-24 00:12:51','2026-12-24 00:13:56',NULL),(5,'QT-20261224-R1-ZHQX',5,6,1,NULL,500.00,90.00,100.00,0.00,690.00,'2026-12-31','REJECTED',NULL,NULL,NULL,'2026-12-24 00:41:14','2026-12-24 00:41:19',1,'2026-12-24 00:41:14','2026-12-24 00:41:19',NULL),(6,'QT-20261224-R1-D7VJ',6,6,1,NULL,500.00,90.00,120.00,20.00,690.00,'2026-12-31','ACCEPTED',NULL,NULL,NULL,'2026-12-24 00:41:24','2026-12-24 00:41:30',1,'2026-12-24 00:41:24','2026-12-24 00:41:30',NULL),(7,'QT-20261224-R1-L70E',7,11,1,NULL,2000.00,20.00,20.00,0.00,2040.00,'2026-12-31','ACCEPTED',NULL,NULL,NULL,'2026-12-24 01:01:20','2026-12-24 01:02:01',1,'2026-12-24 01:01:20','2026-12-24 01:02:01',NULL),(8,'QT-20261224-R1-MWTD',8,6,1,NULL,500.00,90.00,80.00,0.00,670.00,'2026-12-31','ACCEPTED',NULL,NULL,NULL,'2026-12-24 01:29:43','2026-12-24 01:29:48',1,'2026-12-24 01:29:43','2026-12-24 01:29:48',NULL);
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
INSERT INTO `settings` VALUES (1,'company_name','company','PARTSPHERE','string','Company Name','Displayed on quotations, proforma invoices, and final tax invoices.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(2,'company_tagline','company','Verified Parts. Trusted Supply.','string','Company Tagline','Brand tagline used across documents.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(3,'company_gstin','company','','string','Company GSTIN','15-character Goods and Services Tax Identification Number.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(4,'company_address','company','','string','Registered Office Address','Legal billing address shown on invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(5,'default_gst_rate','tax_invoicing','18','decimal','Default GST Rate (%)','Fallback GST percentage for spare parts.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(6,'proforma_invoice_prefix','tax_invoicing','PS-PI-','string','Proforma Invoice Prefix','Unique prefix for pre-payment proforma invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(7,'final_invoice_prefix','tax_invoicing','PS-INV-','string','Final Invoice Prefix','Unique prefix for post-payment final tax invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(8,'quotation_validity_days','operations','7','integer','Quotation Validity (Days)','Default number of days a quotation remains valid.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(9,'payment_upi_enabled','offline_payments','true','boolean','Allow UPI Offline Payments','Requires manual Super Admin verification against actual bank/UPI statement.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(10,'payment_bank_transfer_enabled','offline_payments','true','boolean','Allow Bank Transfer (NEFT/RTGS/IMPS)','Requires manual Super Admin transaction verification.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(11,'payment_cash_enabled','offline_payments','false','boolean','Allow Cash Payments','Optional offline payment method controlled strictly by Super Admin.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(12,'theme_primary_color','appearance','#1E242B','string','Primary Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-24 00:37:30'),(13,'theme_accent_color','appearance','#B45309','string','Accent Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-24 00:37:30');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipments`
--

LOCK TABLES `shipments` WRITE;
/*!40000 ALTER TABLE `shipments` DISABLE KEYS */;
INSERT INTO `shipments` VALUES (2,2,'QC BlueDart','BDQC023022','2026-12-24','2026-12-27',NULL,'DISPATCHED',NULL,1,'2026-12-23 21:00:27','2026-12-23 21:00:27'),(3,3,'QF DTDC','DTQF023206','2026-12-24',NULL,'2026-12-24','DELIVERED',NULL,1,'2026-12-23 21:02:11','2026-12-23 21:02:12'),(4,5,'DTDC Express','DTDC-QASIMP-061109','2026-12-24',NULL,'2026-12-24','DELIVERED',NULL,1,'2026-12-24 00:41:39','2026-12-24 00:41:45'),(5,7,'Professional Couriers','PC-QAB2-065938','2026-12-20',NULL,'2026-12-24','DELIVERED',NULL,1,'2026-12-24 01:29:57','2026-12-24 01:30:03');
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
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (5,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'ADJUSTMENT_IN',10,0,10,NULL,NULL,'Initial stock entered while creating part.',1,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(6,'VENDOR_AVAILABLE_STOCK',4,5,'ADJUSTMENT_IN',8,0,8,NULL,NULL,'Initial supplier stock added while creating part.',1,'2026-12-23 20:59:13','2026-12-23 20:59:13'),(7,'VENDOR_AVAILABLE_STOCK',5,7,'ADJUSTMENT_IN',5,0,5,NULL,NULL,'Initial supplier stock added while creating part.',1,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(8,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'ADJUSTMENT_OUT',-10,10,0,NULL,NULL,'QB zero stock test',1,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(9,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'ADJUSTMENT_IN',10,0,10,NULL,NULL,'QB restock',1,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(10,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'ADJUSTMENT_IN',2,10,12,NULL,NULL,'Restock while manually disabled',1,'2026-12-23 20:59:14','2026-12-23 20:59:14'),(11,'SUPER_ADMIN_WAREHOUSE_STOCK',6,NULL,'ADJUSTMENT_IN',6,0,6,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-23 20:59:15','2026-12-23 20:59:15'),(12,'VENDOR_AVAILABLE_STOCK',7,5,'ADJUSTMENT_IN',4,0,4,NULL,NULL,'Imported via Excel bulk upload.',1,'2026-12-23 20:59:15','2026-12-23 20:59:15'),(13,'SUPER_ADMIN_WAREHOUSE_STOCK',3,5,'PURCHASE_RECEIPT',2,12,14,'PurchaseOrder',2,'Accepted from PO PO-20261224-YYZY after physical inspection.',1,'2026-12-23 21:00:23','2026-12-23 21:00:23'),(14,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'RESERVATION',2,0,2,'Order',2,'Reserved 2 unit(s) for Order #2.',9,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(15,'VENDOR_AVAILABLE_STOCK',4,5,'ORDER_CONFIRMATION',-1,8,7,'Order',2,'Order ORD-20261224-1UUZA confirmed — reduced supplier stock.',9,'2026-12-23 21:00:24','2026-12-23 21:00:24'),(16,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'DISPATCH',-2,14,12,'Order',2,'Dispatched 2 unit(s) for Order #2.',1,'2026-12-23 21:00:27','2026-12-23 21:00:27'),(17,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'RESERVATION',1,0,1,'Order',3,'Reserved 1 unit(s) for Order #3.',9,'2026-12-23 21:02:07','2026-12-23 21:02:07'),(18,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'DISPATCH',-1,12,11,'Order',3,'Dispatched 1 unit(s) for Order #3.',1,'2026-12-23 21:02:11','2026-12-23 21:02:11'),(19,'VENDOR_AVAILABLE_STOCK',7,5,'ORDER_CONFIRMATION',-1,4,3,'Order',4,'Order ORD-20261224-G6ZGG confirmed — reduced supplier stock.',14,'2026-12-24 00:13:56','2026-12-24 00:13:56'),(20,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'RESERVATION',1,0,1,'Order',5,'Reserved 1 unit(s) for Order #5.',9,'2026-12-24 00:41:29','2026-12-24 00:41:29'),(21,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'DISPATCH',-1,11,10,'Order',5,'Dispatched 1 unit(s) for Order #5.',1,'2026-12-24 00:41:39','2026-12-24 00:41:39'),(22,'SUPER_ADMIN_WAREHOUSE_STOCK',6,NULL,'RESERVATION',1,0,1,'Order',6,'Reserved 1 unit(s) for Order #6.',14,'2026-12-24 01:02:01','2026-12-24 01:02:01'),(23,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'RESERVATION',1,0,1,'Order',7,'Reserved 1 unit(s) for Order #7.',9,'2026-12-24 01:29:48','2026-12-24 01:29:48'),(24,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'DISPATCH',-1,10,9,'Order',7,'Dispatched 1 unit(s) for Order #7.',1,'2026-12-24 01:29:57','2026-12-24 01:29:57');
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
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_documents`
--

LOCK TABLES `technician_documents` WRITE;
/*!40000 ALTER TABLE `technician_documents` DISABLE KEYS */;
INSERT INTO `technician_documents` VALUES (6,4,'VISITING_CARD','private','technicians/4/ce455f71-0d28-4127-b37c-f55a3151bc4e.png','card.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:57:44','2026-12-23 20:57:44'),(7,4,'IDENTITY_PROOF','private','technicians/4/a985291d-ad8d-4219-9f0d-f93aef17bf43.pdf','id.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:57:44','2026-12-23 20:57:44'),(8,4,'ADDRESS_PROOF','private','technicians/4/78758cd5-440c-431f-9cb4-3483c55536e9.pdf','addr.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:57:45','2026-12-23 20:57:45'),(9,4,'LIVE_SELFIE','private','technicians/4/0ce86e40-ea25-4dba-9ee9-bebef6c2da6d.png','selfie.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','CAMERA','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:57:45','2026-12-23 20:57:45'),(10,6,'WORKSHOP_FRONT','private','technicians/6/1fea5ffa-0da4-4cab-86d8-36f5daedc1e0.png','shop.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:59:07','2026-12-23 20:59:07'),(11,6,'VISITING_CARD','private','technicians/6/5529d739-5b9a-415b-ad1c-95a6c68d7873.png','card.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(12,6,'IDENTITY_PROOF','private','technicians/6/990c17c5-e13a-4f95-9be6-5f3676e6c703.pdf','id.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(13,6,'ADDRESS_PROOF','private','technicians/6/21400a1d-9a9c-416b-9b6d-cdb7e8511f1c.pdf','addr.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(14,6,'LIVE_SELFIE','private','technicians/6/52e288d6-b51d-4137-a6f4-75e9e38f1692.png','selfie.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','CAMERA','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(15,9,'WORKSHOP_FRONT','private','technicians/9/abce712f-1a6d-46be-8ae8-176b37bee27a.png','shop.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(16,9,'VISITING_CARD','private','technicians/9/475c1953-89c6-4327-bbea-2c8f717f7051.png','card.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(17,9,'IDENTITY_PROOF','private','technicians/9/577b99ea-dc7a-4a79-8081-232943ac1416.pdf','id.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(18,9,'ADDRESS_PROOF','private','technicians/9/c9429e6a-a874-4291-b13a-7b74bf27a51c.pdf','addr.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(19,9,'LIVE_SELFIE','private','technicians/9/2e57b751-c85e-41b3-8a77-1fbe761dd936.png','selfie.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','CAMERA','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(20,11,'LIVE_SELFIE','private','technicians/11/41dc7c5a-dd54-43fe-8c4b-bd7d287b9057.jpg','live_selfie-1798089602227.jpg','image/jpeg',137465,'7dbbeaa08e25229fbd12bb2e4a010510a12b266a9b0ce6d9ab2b405f001d85cc','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 23:50:02','2026-12-23 23:50:02'),(21,11,'WORKSHOP_FRONT','private','technicians/11/86991bfb-c738-4a1c-82d4-30c35e0aee9b.jpg','879750108483347482.jpg','image/jpeg',185763,'6ebf1eeac79debdeb8fba374a1615a5e8fbe23df04a15db486a89462ff4bcd12','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 23:50:07','2026-12-23 23:50:26'),(22,11,'VISITING_CARD','private','technicians/11/02a67818-c91e-4067-95fd-7b312de41d05.jpg','1129066569110269063.jpg','image/jpeg',67878,'adf29ab37bf69d8e089188a9de907b02bc277b2c4eac3934a3d86d88c68af1a8','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 23:50:33','2026-12-23 23:50:33'),(23,11,'IDENTITY_PROOF','private','technicians/11/028f78e9-42bf-45b6-993c-256348fd384f.jpg','download_44_.jpg','image/jpeg',55629,'878eaf45aef8f0e339ded107a0fe6f323b9b49578f0660d2f7e06b86aee3006c','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 23:50:39','2026-12-23 23:50:39'),(24,11,'ADDRESS_PROOF','private','technicians/11/879db477-751d-4315-8f87-cd5738456839.jpg','Download_Black_and_White_Silhouette_of_Rice_Plant_with_Stalks_and_Grain_Clusters_Agricultural_Crop_Art_for_free.jpg','image/jpeg',55422,'009ad78be221ec9f76d91aaf67ec8e194eabb944b2c8e142218e13ca4c5c2e74','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-23 23:50:43','2026-12-23 23:50:43'),(25,12,'WORKSHOP_FRONT','private','technicians/12/fb167892-766b-4edb-be39-c8a5882f4ea7.png','shop.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-24 00:03:50','2026-12-24 00:03:50'),(26,12,'VISITING_CARD','private','technicians/12/911b07d1-27c1-4886-abfa-aa234b912ad2.png','card.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-24 00:03:50','2026-12-24 00:03:50'),(27,12,'IDENTITY_PROOF','private','technicians/12/789c6798-94e6-4c44-8cba-c8194ff21c2e.pdf','id.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-24 00:03:51','2026-12-24 00:03:51'),(28,12,'ADDRESS_PROOF','private','technicians/12/f256a0df-cf17-4ad2-abec-4d409060582e.pdf','addr.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-24 00:03:51','2026-12-24 00:03:51'),(29,12,'LIVE_SELFIE','private','technicians/12/fbb96c74-0f9b-475b-a5d3-1087d466e176.png','selfie.png','image/png',177,'b0442f1c1bb0b9cb9a37c4df2873955cb4c3a89dc425be8bc023b1291847fc77','CAMERA','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','PENDING',NULL,NULL,NULL,'2026-12-24 00:03:51','2026-12-24 00:03:51');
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
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_profiles`
--

LOCK TABLES `technician_profiles` WRITE;
/*!40000 ALTER TABLE `technician_profiles` DISABLE KEYS */;
INSERT INTO `technician_profiles` VALUES (3,6,'Sphere Service Hub','42 Industrial Road','Chennai','Chennai','Tamil Nadu','600001',NULL,NULL,NULL,5,NULL,NULL,'VERIFIED',NULL,NULL,NULL,'2026-12-23 20:47:40',1,'2026-12-23 20:47:40','2026-12-23 20:47:40',NULL),(4,7,'QA Precision Motors QA022735','42 Anna Salai, Guindy','Chennai','Chennai','Tamil Nadu','600032',NULL,NULL,NULL,6,'QA end-to-end test workshop',NULL,'PENDING',NULL,NULL,NULL,NULL,NULL,'2026-12-23 20:57:42','2026-12-23 20:57:42',NULL),(5,8,'QA Admin Workshop QA022735','10 Industrial Estate','Coimbatore','Coimbatore','Tamil Nadu','641018',NULL,NULL,NULL,4,NULL,NULL,'VERIFIED',NULL,NULL,NULL,'2026-12-23 20:57:47',1,'2026-12-23 20:57:47','2026-12-23 20:57:47',NULL),(6,9,'QB Precision Motors QB022903','42 Anna Salai, Guindy','Chennai','Chennai','Tamil Nadu','600032',NULL,NULL,NULL,6,'QA E2E workshop',NULL,'VERIFIED',NULL,NULL,'2026-12-23 20:59:08','2026-12-23 20:59:08',1,'2026-12-23 20:59:07','2026-12-23 20:59:08',NULL),(7,10,'QB Admin Workshop QB022903','10 Industrial Estate','Coimbatore','Coimbatore','Tamil Nadu','641018',NULL,NULL,NULL,4,NULL,NULL,'VERIFIED',NULL,NULL,NULL,'2026-12-23 20:59:09',1,'2026-12-23 20:59:09','2026-12-23 20:59:09',NULL),(8,11,'QB Rej Workshop','99 Test Rd','Madurai','Madurai','Tamil Nadu','625001',NULL,NULL,NULL,1,NULL,NULL,'REJECTED','Incomplete workshop docs QC',NULL,NULL,NULL,NULL,'2026-12-23 20:59:11','2026-12-23 21:00:22',NULL),(9,12,'Subi Precision Service Centre','15 Mount Road, Guindy','Chennai','Chennai','Tamil Nadu','600032',NULL,NULL,NULL,5,NULL,NULL,'VERIFIED',NULL,'Live Gmail SMTP verification approval test.','2026-12-23 21:31:02','2026-12-23 21:31:08',1,'2026-12-23 21:30:53','2026-12-23 21:31:08',NULL),(10,13,'Rejection Test Workshop','1 Test Lane','Chennai','Chennai','Tamil Nadu','600001',NULL,NULL,NULL,1,NULL,NULL,'REJECTED','Live SMTP QA test: uploaded proof image was unclear.',NULL,NULL,NULL,NULL,'2026-12-23 21:31:14','2026-12-23 21:31:23',NULL),(11,14,'Sri Murugan Auto Spares','No. 25, Main Road, Surandai, Tamil Nadu','Surandai','Tenkasi','Tamil Nadu','627859',8.9776020,77.4200390,'Sivagurunatha Puram, சுரண்டை, Veerakeralamputhur, தென்காசி மாவட்டம், Tamil Nadu, 627859, India',5,'Two Wheeler Spare Parts, Four Wheeler Spare Parts, Vehicle Service and Maintenance',NULL,'VERIFIED',NULL,NULL,'2026-12-23 23:50:54','2026-12-23 23:56:25',1,'2026-12-23 23:49:23','2026-12-23 23:56:25',NULL),(12,15,'Subi V2 Motors 053342','15 Mount Road','Chennai','Chennai','Tamil Nadu','600032',NULL,NULL,NULL,3,NULL,NULL,'VERIFIED',NULL,NULL,'2026-12-24 00:03:51','2026-12-24 00:03:55',1,'2026-12-24 00:03:44','2026-12-24 00:03:55',NULL),(13,16,'Rej Workshop 053342','2 Test St','Chennai','Chennai','Tamil Nadu','600001',NULL,NULL,NULL,1,NULL,NULL,'REJECTED','Documents incomplete in V2 verification test.',NULL,NULL,NULL,NULL,'2026-12-24 00:04:02','2026-12-24 00:04:09',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_verifications`
--

LOCK TABLES `technician_verifications` WRITE;
/*!40000 ALTER TABLE `technician_verifications` DISABLE KEYS */;
INSERT INTO `technician_verifications` VALUES (5,3,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',6,'2026-12-23 20:47:40','2026-12-23 20:47:40'),(6,3,'PENDING','VERIFIED','Verified during controlled final UAT setup.',1,'2026-12-23 20:47:40','2026-12-23 20:47:40'),(7,4,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',7,'2026-12-23 20:57:42','2026-12-23 20:57:42'),(8,5,NULL,'VERIFIED','Created and verified directly by Super Admin. Activation link emailed.',1,'2026-12-23 20:57:47','2026-12-23 20:57:47'),(9,6,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',9,'2026-12-23 20:59:07','2026-12-23 20:59:07'),(10,6,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',9,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(11,6,'UNDER_REVIEW','VERIFIED','Status updated to VERIFIED.',1,'2026-12-23 20:59:08','2026-12-23 20:59:08'),(12,7,NULL,'VERIFIED','Created and verified directly by Super Admin. Activation link emailed.',1,'2026-12-23 20:59:09','2026-12-23 20:59:09'),(13,8,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',11,'2026-12-23 20:59:11','2026-12-23 20:59:11'),(14,8,'PENDING','REJECTED','Incomplete workshop docs QC',1,'2026-12-23 21:00:22','2026-12-23 21:00:22'),(15,9,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',12,'2026-12-23 21:30:53','2026-12-23 21:30:53'),(16,9,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',12,'2026-12-23 21:31:02','2026-12-23 21:31:02'),(17,9,'UNDER_REVIEW','VERIFIED','Live Gmail SMTP verification approval test.',1,'2026-12-23 21:31:08','2026-12-23 21:31:08'),(18,10,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',13,'2026-12-23 21:31:14','2026-12-23 21:31:14'),(19,10,'PENDING','REJECTED','Live SMTP QA test: uploaded proof image was unclear.',1,'2026-12-23 21:31:23','2026-12-23 21:31:23'),(20,11,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',14,'2026-12-23 23:49:23','2026-12-23 23:49:23'),(21,11,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',14,'2026-12-23 23:50:54','2026-12-23 23:50:54'),(22,11,'UNDER_REVIEW','VERIFIED','Status updated to VERIFIED.',1,'2026-12-23 23:56:25','2026-12-23 23:56:25'),(23,12,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',15,'2026-12-24 00:03:44','2026-12-24 00:03:44'),(24,12,'PENDING','UNDER_REVIEW','Technician uploaded all 5 mandatory documents and submitted for Super Admin review.',15,'2026-12-24 00:03:51','2026-12-24 00:03:51'),(25,12,'UNDER_REVIEW','VERIFIED','Status updated to VERIFIED.',1,'2026-12-24 00:03:55','2026-12-24 00:03:55'),(26,13,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',16,'2026-12-24 00:04:02','2026-12-24 00:04:02'),(27,13,'PENDING','REJECTED','Documents incomplete in V2 verification test.',1,'2026-12-24 00:04:09','2026-12-24 00:04:09');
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
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'PARTSPHERE Administrator','subisha2002.m@gmail.com','+91 9999999999','SUPER_ADMIN',1,'2026-12-23 05:17:36','2026-12-23 05:17:36','VERIFIED','$2y$12$cw9Bm2rtsxICgUhXEqPWPOLIbPRtkCebrV0G4zZhKcDp9SIOQImlO',NULL,'2026-12-23 23:29:15','2026-12-24 02:06:59',NULL,0,'2026-12-23 05:48:57',NULL,NULL,NULL,'2026-12-23 04:50:44','2026-12-24 02:07:02',NULL),(6,'UAT Verified Technician','technician.uat@partsphere.in','9876501234','TECHNICIAN',1,NULL,'2026-12-23 20:47:39','VERIFIED','$2y$12$f8CnM9nXb0rZynddkz4ptOMvKX8FT.ry00YKi1jK1lEkYLrVUxh7G',NULL,'2026-12-23 20:47:40',NULL,NULL,0,'2026-12-23 20:47:40',NULL,NULL,'2026-12-23 20:47:40','2026-12-23 20:47:40','2026-12-23 20:47:40',NULL),(7,'QA Tech QA022735','qa.tech.qa022735@example.test','9796876388','TECHNICIAN',1,NULL,'2026-12-23 20:57:40','VERIFIED','$2y$12$1SwEcNW4ArEUegkHOWYCGuqM/Y6ODzWCPpNvm5vDSz9/6oU05BOV2',NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,'2026-12-23 20:57:42','2026-12-23 20:57:42',NULL),(8,'QA Admin Tech QA022735','qa.act.qa022735@example.test','9332803488','TECHNICIAN',1,NULL,NULL,'VERIFIED','$2y$12$.b4jByQyOFsw5fcq5klILejT.nJoXQCFjVGUbiaGFOThEWOriJXEG',NULL,'2026-12-23 20:57:48','2026-12-23 23:47:16',NULL,0,'2026-12-23 20:57:47',NULL,NULL,'2026-12-23 20:57:47','2026-12-23 20:57:47','2026-12-23 23:47:16',NULL),(9,'QB Tech QB022903','qb.tech.qb022903@example.test','9753908154','TECHNICIAN',1,NULL,'2026-12-23 20:59:06','VERIFIED','$2y$12$y/nDQLReiHVBC9JsKbeife4EM.p0C9VlGQsy7qlglx/aBUo2cUTLq',NULL,NULL,NULL,NULL,0,NULL,'842106ac81449872eb6f5268ff3be6b30f2c617fb1f552f14c8a644d8f98a895','2026-12-26 20:59:08',NULL,'2026-12-23 20:59:07','2026-12-23 21:02:12',NULL),(10,'QB Admin Tech QB022903','qb.act.qb022903@example.test','9343573533','TECHNICIAN',1,NULL,NULL,'VERIFIED','$2y$12$2PeMdNTmRKzwIsuhqQQ5yeI6QjhHR2LgKmkYt9HQurX/EqRODgQ9K',NULL,'2026-12-23 20:59:10',NULL,NULL,0,'2026-12-23 20:59:09',NULL,NULL,'2026-12-23 20:59:09','2026-12-23 20:59:09','2026-12-23 20:59:10',NULL),(11,'QB Rej Tech QB022903','qb.rej.qb022903@example.test','9638313050','TECHNICIAN',1,NULL,'2026-12-23 20:59:10','VERIFIED','$2y$12$LVLTfQlNV4PF2WkvuEkIu.TpwfMAjKb/FS0hHrG6C714FFrataZt.',NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,'2026-12-23 20:59:11','2026-12-23 20:59:11',NULL),(12,'Subi QA Technician','subipcs@gmail.com','9827561383','TECHNICIAN',1,NULL,'2026-12-23 21:30:53','VERIFIED','$2y$12$iweKxmNoE3mifpdzpp9DpOhwJYZUd6a4ZTj/GeVtOLb8AIR1B9d1u',NULL,NULL,NULL,NULL,0,NULL,'4f3283b239688919a8b87ab80baac87046320ced70e677d5ce765311bab02472','2026-12-26 21:31:08',NULL,'2026-12-23 21:30:53','2026-12-23 21:31:08',NULL),(13,'Subi Rejection Test','subipcs+rej@gmail.com','9757760099','TECHNICIAN',1,NULL,'2026-12-23 21:31:13','VERIFIED','$2y$12$fR6lUTpnN345OW5F6OqcP.gRzOVRuoww0ZUW7GjmLWXbBHiM3cpF6',NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,'2026-12-23 21:31:14','2026-12-23 21:31:14',NULL),(14,'Arun Kumar','subisurya525@gmail.com','9080280818','TECHNICIAN',1,NULL,'2026-12-23 23:44:05','VERIFIED','$2y$12$DvxDzlVvdFv6MdPZpq.UKO8xYNbdcaqmw42GZS3igQa43IOPq5IoC',NULL,NULL,'2026-12-24 02:09:44',NULL,0,NULL,'0f22a557fc9d929687cd4391aaf76d5e3bfc59faf7ef17f6d95824d113b3f476','2026-12-26 23:56:25',NULL,'2026-12-23 23:49:23','2026-12-24 02:09:44',NULL),(15,'Subi V2 Tech 053342','subipcs+v2053342@gmail.com','9856482451','TECHNICIAN',1,NULL,'2026-12-24 00:03:43','VERIFIED','$2y$12$kQZuE7u7mHMiHSN/LhU3wuewboF21E5Rpsh3AKsV57icPdJCoKOGS',NULL,'2026-12-24 00:04:00',NULL,NULL,0,'2026-12-24 00:04:00',NULL,NULL,'2026-12-24 00:04:00','2026-12-24 00:03:44','2026-12-24 00:04:00',NULL),(16,'Subi V2 Rej 053342','subipcs+v2rej053342@gmail.com','9759329229','TECHNICIAN',1,NULL,'2026-12-24 00:04:01','VERIFIED','$2y$12$sEID/QegXT6ppr7Fxbz2S.VVeSEuOe9NNwQdnHLhiFUcvAndXcC4C',NULL,NULL,NULL,NULL,0,NULL,NULL,NULL,NULL,'2026-12-24 00:04:02','2026-12-24 00:04:02',NULL);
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
INSERT INTO `vehicle_brands` VALUES (1,'Maruti Suzuki','maruti-suzuki','India / Japan',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(2,'Hyundai','hyundai','South Korea',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(3,'Tata Motors','tata-motors','India',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(4,'Mahindra','mahindra','India',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(5,'Toyota','toyota','Japan',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(6,'Honda','honda','Japan',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(7,'Volkswagen','volkswagen','Germany',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(8,'Skoda','skoda','Czech Republic',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(9,'Kia','kia','South Korea',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL),(10,'Renault','renault','France',1,'2026-12-23 04:50:44','2026-12-23 04:50:44',NULL);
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
INSERT INTO `vendor_documents` VALUES (1,2,'IDENTITY_PROOF','private','vendors/2/dfb7ef3b-ea07-48c9-8935-a00f5aea4624.png','owner.png','image/png',177,'UPLOAD',NULL,1,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(2,2,'SHOP_PHOTO','private','vendors/2/1806d20e-90b7-48c6-b077-7333409be9cf.png','shop.png','image/png',177,'UPLOAD',NULL,1,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(3,2,'GST_CERTIFICATE','private','vendors/2/b133189d-243e-4bbf-80af-4067f9b9123c.pdf','gst.pdf','application/pdf',45,'UPLOAD',NULL,1,'2026-12-23 20:57:50','2026-12-23 20:57:50'),(4,5,'IDENTITY_PROOF','private','vendors/5/20fdc9de-c15b-42bb-a123-12722eec8b86.png','owner.png','image/png',177,'UPLOAD',NULL,1,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(5,5,'SHOP_PHOTO','private','vendors/5/e93704a4-c507-4c9f-a418-f323610bc0ed.png','shop.png','image/png',177,'UPLOAD',NULL,1,'2026-12-23 20:59:12','2026-12-23 20:59:12'),(6,5,'GST_CERTIFICATE','private','vendors/5/d161d362-5130-4f3e-b92d-f333604d12d9.pdf','gst.pdf','application/pdf',45,'UPLOAD',NULL,1,'2026-12-23 20:59:12','2026-12-23 20:59:12');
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
INSERT INTO `vendor_payments` VALUES (2,2,5,'BANK_TRANSFER','QC-VPAY-QC023022','2026-12-24',731.60,NULL,NULL,1,'2026-12-23 21:00:23','2026-12-23 21:00:23');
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_stock`
--

LOCK TABLES `vendor_stock` WRITE;
/*!40000 ALTER TABLE `vendor_stock` DISABLE KEYS */;
INSERT INTO `vendor_stock` VALUES (2,5,4,'QB-SUP-QB022903','QB-SupBrand',NULL,7,850.00,'2026-12-24',NULL,'AVAILABLE',NULL,9,'2026-12-23 20:59:13','2026-12-23 21:00:24',NULL),(3,7,5,'QB-SUP2-QB022903','QB-SupBrand',NULL,5,900.00,'2026-12-24',NULL,'AVAILABLE',NULL,1,'2026-12-23 20:59:14','2026-12-23 20:59:14',NULL),(4,5,7,'QB-XL-B-QB022903','LG',NULL,3,700.00,'2026-12-24',NULL,'AVAILABLE',NULL,14,'2026-12-23 20:59:15','2026-12-24 00:13:56',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (2,'SUP-2026-OSWXM','QA Apex Supplier QA022735','QA Apex Spares Hub QA022735','9516620863',NULL,'qa.sup.qa022735@example.test','77 Guindy Industrial Estate, Chennai','Pending',NULL,'Pending',NULL,'Wholesale HVAC & Industrial components',NULL,NULL,NULL,NULL,'VERIFIED','SELF_REGISTRATION',NULL,'Physically verified in QA E2E',NULL,'2026-12-23 20:57:50',1,NULL,'2026-12-23 20:57:49','2026-12-23 20:57:50',NULL),(3,'SUP-2026-1CDFF','QA Rej Sup QA022735','QA Rej Sup QA022735','9424772289',NULL,'qa.suprej.qa022735@example.test','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'REJECTED','SELF_REGISTRATION',NULL,'QA unreachable address','QA unreachable address',NULL,NULL,NULL,'2026-12-23 20:57:50','2026-12-23 20:57:50',NULL),(4,'SUP-2026-WHLDL','QA Direct Sup QA022735','QA Direct Spares QA022735','9280913318',NULL,'qa.direct.QA022735@example.test','12 Ambattur Estate','Chennai',NULL,'Tamil Nadu','600058',NULL,NULL,NULL,NULL,NULL,'VERIFIED','ADMIN',NULL,NULL,NULL,'2026-12-23 20:57:50',1,1,'2026-12-23 20:57:50','2026-12-23 20:57:50',NULL),(5,'SUP-2026-NXJZV','QB Apex Supplier QB022903','QB Apex Spares QB022903','9549960168',NULL,'qb.sup.qb022903@example.test','77 Guindy Estate, Chennai','Pending',NULL,'Pending',NULL,'Wholesale HVAC & Industrial',NULL,NULL,NULL,NULL,'VERIFIED','SELF_REGISTRATION',NULL,'Physically verified QB',NULL,'2026-12-23 20:59:12',1,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12',NULL),(6,'SUP-2026-QP0IL','QB Rej Sup QB022903','QB Rej Sup QB022903','9466880367',NULL,'qb.suprej.qb022903@example.test','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'REJECTED','SELF_REGISTRATION',NULL,'Unreachable QB','Unreachable QB',NULL,NULL,NULL,'2026-12-23 20:59:12','2026-12-23 20:59:12',NULL),(7,'SUP-2026-1NWTR','QB Direct Sup QB022903','QB Direct Spares QB022903','9297754678',NULL,'qb.direct.QB022903@example.test','12 Ambattur Estate','Chennai',NULL,'Tamil Nadu','600058',NULL,NULL,NULL,NULL,NULL,'VERIFIED','ADMIN',NULL,NULL,NULL,'2026-12-23 20:59:12',1,1,'2026-12-23 20:59:12','2026-12-23 20:59:12',NULL),(8,'SUP-2026-ZVS5X','Subi QA Parts Supplier','Subi QA Industrial Spares','9699589692',NULL,'subipcs+sup@gmail.com','45 Industrial Estate, Guindy, Chennai','Pending',NULL,'Pending',NULL,'Multi-industry spare parts supplier',NULL,NULL,NULL,NULL,'VERIFIED','SELF_REGISTRATION',NULL,'Live SMTP QA approval verification.',NULL,'2026-12-23 21:31:40',1,NULL,'2026-12-23 21:31:28','2026-12-23 21:31:40',NULL),(9,'SUP-2026-ENP7C','Subi QA Rejected Supplier','Subi QA Rejected Supplier','9596013752',NULL,'subipcs+suprej@gmail.com','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'REJECTED','SELF_REGISTRATION',NULL,'Live SMTP QA test: shop address could not be verified.','Live SMTP QA test: shop address could not be verified.',NULL,NULL,NULL,'2026-12-23 21:31:51','2026-12-23 21:31:58',NULL),(10,'SUP-2026-IWOQ2','Subi Surya','Subi Surya','8525838636',NULL,'suryagsun05@gmail.com','Pending verification','Pending',NULL,'Pending',NULL,NULL,NULL,NULL,NULL,NULL,'PENDING','SELF_REGISTRATION',NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-24 01:25:08','2026-12-24 01:25:08',NULL);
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
  `reorder_level` int unsigned NOT NULL DEFAULT '0',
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warehouse_stock`
--

LOCK TABLES `warehouse_stock` WRITE;
/*!40000 ALTER TABLE `warehouse_stock` DISABLE KEYS */;
INSERT INTO `warehouse_stock` VALUES (2,3,NULL,NULL,9,0,0,3,318.57,500.00,'INSPECTED','2026-12-23 21:00:23',1,'2026-12-23 20:59:13','2026-12-24 01:29:57'),(3,6,NULL,NULL,6,1,0,2,500.00,750.00,'INSPECTED','2026-12-23 20:59:15',14,'2026-12-23 20:59:15','2026-12-24 01:02:01');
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

-- Dump completed on 2026-12-24 13:13:09
