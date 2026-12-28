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
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','2','Updated part \'Washing Machine Drain Pump\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:33:14','2026-12-27 23:33:14'),(2,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','1','Updated part \'AC Compressor\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:33:33','2026-12-27 23:33:33'),(3,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','2','Updated part \'Washing Machine Drain Pump\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:33:59','2026-12-27 23:33:59'),(4,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_UPDATED','catalogue','App\\Models\\Part','1','Updated part \'AC Compressor\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:34:08','2026-12-27 23:34:08'),(5,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9080280818.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"9080280818\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-27 23:41:51','2026-12-27 23:41:51'),(6,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 9080280818.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"9080280818\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-27 23:43:11','2026-12-27 23:43:11'),(7,25,'Murugan','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','1','Technician Murugan (Sri Murugan SphereParts) registered (mobile verification: VERIFIED).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"city\": \"surandai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-27 23:45:14','2026-12-27 23:45:14'),(8,25,'Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','1','Uploaded Live Selfie via CAMERA.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-27 23:45:36','2026-12-27 23:45:36'),(9,25,'Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','2','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-27 23:45:45','2026-12-27 23:45:45'),(10,25,'Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','3','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-27 23:45:49','2026-12-27 23:45:49'),(11,25,'Murugan','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','4','Uploaded Identity Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-27 23:45:54','2026-12-27 23:45:54'),(12,25,'Murugan','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','1','Technician Murugan submitted all 4 required documents for verification.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"to_status\": \"PENDING\", \"from_status\": \"PENDING\"}','2026-12-27 23:45:58','2026-12-27 23:45:58'),(13,25,'Murugan','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','25','User ganthimurugan1977@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:46:06','2026-12-27 23:46:06'),(14,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','1','Sri Murugan SphereParts transitioned from PENDING to VERIFIED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"PENDING\"}','2026-12-27 23:47:03','2026-12-27 23:47:03'),(15,25,'Murugan','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','25','User ganthimurugan1977@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-27 23:47:35','2026-12-27 23:47:35'),(16,25,'Murugan','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','1','Parts request PR-20261228-EADGD submitted by Sri Murugan SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:48:31','2026-12-27 23:48:31'),(17,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','1','Created quotation QT-20261228-R1-OHPL (rev 1) for PR-20261228-EADGD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:53:31','2026-12-27 23:53:31'),(18,25,'Murugan','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','1','Quotation QT-20261228-R1-OHPL accepted. Order ORD-20261228-JWVHO and Invoice PS-INV-20261228-00001-IZV generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:53:41','2026-12-27 23:53:41'),(19,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','1','Uploaded PACKING_VIDEO for order ORD-20261228-JWVHO.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:55:05','2026-12-27 23:55:05'),(20,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','1','Order ORD-20261228-JWVHO marked SHIPPED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:55:08','2026-12-27 23:55:08'),(21,25,'Murugan','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','1','Technician confirmed delivery for ORD-20261228-JWVHO. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review\": \"thank u nice product\"}','2026-12-27 23:55:50','2026-12-27 23:55:50'),(22,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','1','Payment confirmed SUCCESS for order ORD-20261228-JWVHO.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-27 23:56:32','2026-12-27 23:56:32'),(23,NULL,NULL,NULL,'OTP_VERIFIED','auth',NULL,NULL,'Mobile OTP verified for 8525838636.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"mobile\": \"8525838636\", \"purpose\": \"TECHNICIAN_REGISTRATION\"}','2026-12-28 00:07:13','2026-12-28 00:07:13'),(24,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_REGISTERED','technicians','App\\Models\\TechnicianProfile','2','Technician Arun Kumar (Arun SphereParts) registered (mobile verification: VERIFIED).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"city\": \"Surandai\", \"state\": \"Tamil Nadu\", \"mobile_verification_status\": \"VERIFIED\"}','2026-12-28 00:08:52','2026-12-28 00:08:52'),(25,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','5','Uploaded Live Selfie via CAMERA.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"LIVE_SELFIE\", \"capture_source\": \"CAMERA\"}','2026-12-28 00:09:07','2026-12-28 00:09:07'),(26,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','6','Uploaded Shop / Workshop Front Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"WORKSHOP_FRONT\", \"capture_source\": \"UPLOAD\"}','2026-12-28 00:09:14','2026-12-28 00:09:14'),(27,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','7','Uploaded Visiting Card Photo via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"VISITING_CARD\", \"capture_source\": \"UPLOAD\"}','2026-12-28 00:09:18','2026-12-28 00:09:18'),(28,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_DOCUMENT_UPLOADED','technicians','App\\Models\\TechnicianDocument','8','Uploaded Identity Proof via UPLOAD.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"document_type\": \"IDENTITY_PROOF\", \"capture_source\": \"UPLOAD\"}','2026-12-28 00:09:24','2026-12-28 00:09:24'),(29,26,'Arun Kumar','TECHNICIAN','TECHNICIAN_VERIFICATION_SUBMITTED','technicians','App\\Models\\TechnicianProfile','2','Technician Arun Kumar submitted all 4 required documents for verification.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"to_status\": \"PENDING\", \"from_status\": \"PENDING\"}','2026-12-28 00:09:26','2026-12-28 00:09:26'),(30,26,'Arun Kumar','TECHNICIAN','AUTH_LOGOUT','auth','App\\Models\\User','26','User subipcs@gmail.com signed out.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:09:32','2026-12-28 00:09:32'),(31,1,'PARTSPHERE Administrator','SUPER_ADMIN','TECHNICIAN_APPROVED','technicians','App\\Models\\TechnicianProfile','2','Arun SphereParts transitioned from PENDING to VERIFIED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"reason\": null, \"to_status\": \"VERIFIED\", \"from_status\": \"PENDING\"}','2026-12-28 00:09:55','2026-12-28 00:09:55'),(32,26,'Arun Kumar','TECHNICIAN','AUTH_LOGIN_SUCCESS','auth','App\\Models\\User','26','User subipcs@gmail.com signed in successfully.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"device_name\": \"partsphere-web\"}','2026-12-28 00:10:30','2026-12-28 00:10:30'),(33,1,'PARTSPHERE Administrator','SUPER_ADMIN','CATEGORY_CREATED','catalogue','App\\Models\\PartCategory','5','Created category \'Refrigerator\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:11:19','2026-12-28 00:11:19'),(34,1,'PARTSPHERE Administrator','SUPER_ADMIN','SUBCATEGORY_CREATED','catalogue','App\\Models\\PartCategory','6','Created subcategory \'Compressor\' under \'Refrigerator\'.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:11:34','2026-12-28 00:11:34'),(35,1,'PARTSPHERE Administrator','SUPER_ADMIN','SPHERE_PART_CREATED','catalogue','App\\Models\\Part','3','Created part \'Fan Motor\' (Air Conditioners) as OUR_STOCK.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:13:38','2026-12-28 00:13:38'),(36,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','2','Parts request PR-20261228-NDCFC submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:17:29','2026-12-28 00:17:29'),(37,1,'PARTSPHERE Administrator','SUPER_ADMIN','QUOTATION_CREATED','quotations','App\\Models\\Quotation','2','Created quotation QT-20261228-R1-JRUL (rev 1) for PR-20261228-NDCFC.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:18:39','2026-12-28 00:18:39'),(38,26,'Arun Kumar','TECHNICIAN','QUOTATION_ACCEPTED','quotations','App\\Models\\Order','2','Quotation QT-20261228-R1-JRUL accepted. Order ORD-20261228-APFUG and Invoice PS-INV-20261228-00002-IQB generated.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:18:54','2026-12-28 00:18:54'),(39,1,'PARTSPHERE Administrator','SUPER_ADMIN','PACKING_EVIDENCE_UPLOADED','fulfilment','App\\Models\\PackingEvidence','2','Uploaded PACKING_VIDEO for order ORD-20261228-APFUG.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:19:29','2026-12-28 00:19:29'),(40,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_SHIPPED','fulfilment','App\\Models\\Shipment','2','Order ORD-20261228-APFUG marked SHIPPED.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:19:36','2026-12-28 00:19:36'),(41,26,'Arun Kumar','TECHNICIAN','DELIVERY_CONFIRMED','fulfilment','App\\Models\\Order','2','Technician confirmed delivery for ORD-20261228-APFUG. Status: DELIVERED (awaiting payment & admin closure).','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','{\"review\": \"nice product\"}','2026-12-28 00:20:38','2026-12-28 00:20:38'),(42,1,'PARTSPHERE Administrator','SUPER_ADMIN','ORDER_PAYMENT_CONFIRMED','orders','App\\Models\\Order','2','Payment confirmed SUCCESS for order ORD-20261228-APFUG.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 00:20:56','2026-12-28 00:20:56'),(43,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','3','Parts request PR-20261228-BQXI9 submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 02:03:07','2026-12-28 02:03:07'),(44,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','4','Parts request PR-20261228-68NZ4 submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 02:09:47','2026-12-28 02:09:47'),(45,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','5','Parts request PR-20261228-39D9S submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 04:26:54','2026-12-28 04:26:54'),(46,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','6','Parts request PR-20261228-UUCD7 submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 04:49:12','2026-12-28 04:49:12'),(47,26,'Arun Kumar','TECHNICIAN','PARTS_REQUEST_SUBMITTED','requests','App\\Models\\PartsRequest','7','Parts request PR-20261228-EHJJH submitted by Arun SphereParts.','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',NULL,'2026-12-28 05:03:10','2026-12-28 05:03:10');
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
INSERT INTO `cache` VALUES ('vrepair_cache_0367a9f8aa7310f18a298b724ebf3cd4','i:1;',1798435774),('vrepair_cache_0367a9f8aa7310f18a298b724ebf3cd4:timer','i:1798435774;',1798435774),('vrepair_cache_5a1860cd025541c896624da43efe55f6','i:2;',1798454782),('vrepair_cache_5a1860cd025541c896624da43efe55f6:timer','i:1798454782;',1798454782),('vrepair_cache_5c785c036466adea360111aa28563bfd556b5fba','i:1;',1798436490),('vrepair_cache_5c785c036466adea360111aa28563bfd556b5fba:timer','i:1798436490;',1798436490),('vrepair_cache_887309d048beef83ad3eabf2a79a64a389ab1c9f','i:7;',1798454193),('vrepair_cache_887309d048beef83ad3eabf2a79a64a389ab1c9f:timer','i:1798454193;',1798454193),('vrepair_cache_9b9f053eb5076b8be6727174d2cb19b7','i:10;',1798454726),('vrepair_cache_9b9f053eb5076b8be6727174d2cb19b7:timer','i:1798454726;',1798454726),('vrepair_cache_chat:hb:1','b:1;',1798454752),('vrepair_cache_chat:hb:25','b:1;',1798435744),('vrepair_cache_chat:hb:26','b:1;',1798454752),('vrepair_cache_d1b2a71c2ac25438862edb55279be996','i:11;',1798454782),('vrepair_cache_d1b2a71c2ac25438862edb55279be996:timer','i:1798454782;',1798454782);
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversation_participants`
--

LOCK TABLES `conversation_participants` WRITE;
/*!40000 ALTER TABLE `conversation_participants` DISABLE KEYS */;
INSERT INTO `conversation_participants` VALUES (1,1,1,'ADMIN','2026-12-28 05:01:48',NULL,NULL,1,'2026-12-27 23:31:48','2026-12-27 23:31:48'),(2,1,25,'MEMBER','2026-12-27 23:47:07',NULL,NULL,1,'2026-12-27 23:47:07','2026-12-27 23:47:07'),(3,2,1,'ADMIN','2026-12-27 23:55:08',2,'2026-12-27 23:56:07',1,'2026-12-27 23:55:08','2026-12-27 23:56:32'),(4,2,25,'MEMBER','2026-12-27 23:55:08',NULL,NULL,1,'2026-12-27 23:55:08','2026-12-27 23:56:32'),(5,1,26,'MEMBER','2026-12-28 00:10:04',NULL,NULL,1,'2026-12-28 00:10:04','2026-12-28 00:10:04'),(6,3,1,'ADMIN','2026-12-28 00:19:36',12,'2026-12-28 05:08:33',1,'2026-12-28 00:19:36','2026-12-28 05:08:33'),(7,3,26,'MEMBER','2026-12-28 00:19:36',12,'2026-12-28 05:12:48',1,'2026-12-28 00:19:36','2026-12-28 05:12:48');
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conversations`
--

LOCK TABLES `conversations` WRITE;
/*!40000 ALTER TABLE `conversations` DISABLE KEYS */;
INSERT INTO `conversations` VALUES (1,'GROUP','All Technicians','all-technicians',1,NULL,'2026-12-27 23:31:48','2026-12-27 23:31:48'),(2,'DIRECT','Murugan',NULL,1,'2026-12-27 23:56:32','2026-12-27 23:55:08','2026-12-27 23:56:32'),(3,'DIRECT','Arun Kumar',NULL,1,'2026-12-28 05:03:15','2026-12-28 00:19:36','2026-12-28 05:03:15');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_evidence`
--

LOCK TABLES `delivery_evidence` WRITE;
/*!40000 ALTER TABLE `delivery_evidence` DISABLE KEYS */;
INSERT INTO `delivery_evidence` VALUES (1,1,1,1,'UNBOXING_VIDEO','private','delivery/1/757762fe-2062-4fa0-b643-d907309c5912.webm','7191330-uhd_2560_1080_25fps-compressed.webm','video/webm',1334764,1,1,1,NULL,'2026-12-27 23:55:50','2026-12-27 23:55:42','2026-12-27 23:55:50'),(2,2,2,2,'UNBOXING_VIDEO','private','delivery/2/a6e53992-2ca4-475b-8dd7-ddfd3dabd8e1.webm','9594575-uhd_4096_2160_25fps-compressed.webm','video/webm',1460527,1,1,1,NULL,'2026-12-28 00:20:38','2026-12-28 00:20:28','2026-12-28 00:20:38');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (1,1,'AC Compressor (LG)','VR-AC-001',NULL,1,1800.00,1.00,18.00,1818.00,'2026-12-27 23:53:40','2026-12-27 23:53:40'),(2,2,'AC Compressor (LG)','VR-AC-001',NULL,1,1800.00,1.00,18.00,1818.00,'2026-12-28 00:18:53','2026-12-28 00:18:53');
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
  `gst_applicable` tinyint(1) NOT NULL DEFAULT '1',
  `gstin` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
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
  `email_delivery_status` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `email_sent_at` timestamp NULL DEFAULT NULL,
  `email_error` text COLLATE utf8mb4_unicode_ci,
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (1,'PS-INV-20261228-00001-IZV','ORDER',1,1,'2026-12-28','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"surandai\", \"name\": \"Murugan\", \"email\": \"ganthimurugan1977@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"9080280818\", \"address\": \"main road surandai, surandai, tenkasi, Tamil Nadu, 878898\", \"pincode\": \"878898\", \"workshop_name\": \"Sri Murugan SphereParts\"}',1800.00,1,NULL,18.00,0.00,0.00,1818.00,'SUCCESS','2026-12-28','2026-12-28','2026-12-28',NULL,NULL,'invoices/ORDER/PS-INV-20261228-00001-IZV.pdf',0,'PENDING',NULL,NULL,25,'2026-12-27 23:53:40','2026-12-27 23:56:31'),(2,'PS-INV-20261228-00002-IQB','ORDER',2,2,'2026-12-28','{\"name\": \"PARTSPHERE\", \"gstin\": \"\", \"address\": \"\", \"tagline\": \"Verified Parts. Trusted Supply.\"}','{\"city\": \"Surandai\", \"name\": \"Arun Kumar\", \"email\": \"subipcs@gmail.com\", \"gstin\": \"\", \"state\": \"Tamil Nadu\", \"mobile\": \"8525838636\", \"address\": \"Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859\", \"pincode\": \"627859\", \"workshop_name\": \"Arun SphereParts\"}',1800.00,1,NULL,18.00,0.00,0.00,1818.00,'SUCCESS','2026-12-28','2026-12-28','2026-12-28',NULL,NULL,'invoices/ORDER/PS-INV-20261228-00002-IQB.pdf',0,'PENDING',NULL,NULL,26,'2026-12-28 00:18:53','2026-12-28 00:20:55');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_attachments`
--

LOCK TABLES `message_attachments` WRITE;
/*!40000 ALTER TABLE `message_attachments` DISABLE KEYS */;
INSERT INTO `message_attachments` VALUES (1,7,'private','chat/3/ed45507d-9ac1-450e-aa8d-7d6c16d1d4c5.webm','vrepair-voice-1798443270592.webm','video/webm',219197,'2026-12-28 02:09:06','2026-12-28 02:09:06'),(2,12,'private','requests/7/voice/e0e11533-de8b-4750-aefd-0d5a8a8b2501.webm','vrepair-voice-1798453933993.webm','video/webm',140679,'2026-12-28 05:03:15','2026-12-28 05:03:15');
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
INSERT INTO `message_reads` VALUES (1,2,1,'2026-12-27 23:55:55'),(2,4,26,'2026-12-28 00:19:45'),(3,5,1,'2026-12-28 00:21:30'),(4,6,26,'2026-12-28 00:52:12'),(5,11,1,'2026-12-28 04:50:40'),(6,10,1,'2026-12-28 04:50:40'),(7,9,1,'2026-12-28 04:50:40'),(8,8,1,'2026-12-28 04:50:40'),(9,7,1,'2026-12-28 04:50:40'),(10,12,1,'2026-12-28 05:08:31');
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
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (1,2,1,NULL,'📦 Order ORD-20261228-JWVHO has been SHIPPED. View Order Details: /technician/orders/1 [[PACKING_VIDEO:1]]','TEXT',0,NULL,NULL,'2026-12-27 23:55:08','2026-12-27 23:55:08',NULL),(2,2,25,NULL,'✅ Delivery confirmed for order ORD-20261228-JWVHO. Unboxing video & review submitted. Status: DELIVERED. /admin/orders/1 [[UNBOXING_VIDEO:1]]','TEXT',0,NULL,NULL,'2026-12-27 23:55:50','2026-12-27 23:55:50',NULL),(3,2,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261228-JWVHO. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-27 23:56:32','2026-12-27 23:56:32',NULL),(4,3,1,NULL,'📦 Order ORD-20261228-APFUG has been SHIPPED. View Order Details: /technician/orders/2 [[PACKING_VIDEO:2]]','TEXT',0,NULL,NULL,'2026-12-28 00:19:36','2026-12-28 00:19:36',NULL),(5,3,26,NULL,'✅ Delivery confirmed for order ORD-20261228-APFUG. Unboxing video & review submitted. Status: DELIVERED. /admin/orders/2 [[UNBOXING_VIDEO:2]]','TEXT',0,NULL,NULL,'2026-12-28 00:20:38','2026-12-28 00:20:38',NULL),(6,3,1,NULL,'💳 Payment confirmed as SUCCESS for order ORD-20261228-APFUG. Your invoice payment status is now updated.','TEXT',0,NULL,NULL,'2026-12-28 00:20:56','2026-12-28 00:20:56',NULL),(7,3,26,NULL,'எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு','TEXT',0,NULL,NULL,'2026-12-28 02:09:06','2026-12-28 02:09:06',NULL),(8,3,26,NULL,'Parts Request Submitted: PR-20261228-68NZ4 (LG – Spare Part – Qty: 2)','TEXT',0,NULL,NULL,'2026-12-28 02:09:52','2026-12-28 02:09:52',NULL),(9,3,26,NULL,'Parts Request Submitted: PR-20261228-39D9S (Fan Motor – Qty: 2)','TEXT',0,NULL,NULL,'2026-12-28 04:26:59','2026-12-28 04:26:59',NULL),(10,3,26,NULL,'🛠️ New Parts Request PR-20261228-UUCD7: Drain Pump (Qty: 1). [[PARTS_REQUEST:6]]','TEXT',0,NULL,NULL,'2026-12-28 04:49:17','2026-12-28 04:49:17',NULL),(11,3,26,NULL,'Parts Request Submitted: PR-20261228-UUCD7 (Drain Pump – Qty: 1)','TEXT',0,NULL,NULL,'2026-12-28 04:49:18','2026-12-28 04:49:18',NULL),(12,3,26,NULL,'New Parts Request – PR-20261228-EHJJH | Drain Pump | Qty: 1 [[PARTS_REQUEST:7]]','TEXT',0,NULL,NULL,'2026-12-28 05:03:15','2026-12-28 05:03:15',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_23_100707_create_personal_access_tokens_table',1),(5,'2026_12_23_110001_add_partsphere_columns_to_users_table',1),(6,'2026_12_23_110002_create_technician_tables',1),(7,'2026_12_23_110003_create_vendor_tables',1),(8,'2026_12_23_110004_create_catalogue_tables',1),(9,'2026_12_23_110005_create_inventory_tables',1),(10,'2026_12_23_110006_create_request_and_quotation_tables',1),(11,'2026_12_23_110007_create_procurement_tables',1),(12,'2026_12_23_110008_create_order_payment_invoice_tables',1),(13,'2026_12_23_110009_create_fulfilment_and_dispute_tables',1),(14,'2026_12_23_110010_create_system_tables',1),(15,'2026_12_23_120001_create_otp_verifications_table',1),(16,'2026_12_23_130001_add_phase3_to_7_columns',2),(17,'2026_12_23_140001_add_profile_and_security_columns_to_users_table',3),(18,'2026_12_23_150001_add_otp_status_and_email_tracking_columns',4),(19,'2026_12_23_160001_upgrade_to_universal_sphere_parts',5),(20,'2026_12_23_180001_workflow_simplification_and_enhancements',6),(21,'2026_12_24_120001_create_chat_tables',7),(22,'2026_12_24_140001_simplify_order_workflow_columns',8),(23,'2026_12_26_160500_drop_min_stock_alert_from_parts',9),(24,'2026_12_28_120000_add_voice_ai_gst_and_terms_fields',10);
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
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,25,'TECHNICIAN_REGISTERED','Registration Completed','Registration successful. Your account is waiting for Super Admin approval.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:45:58','2026-12-27 23:45:58'),(2,1,'TECHNICIAN_REGISTERED','New Technician Registration Completed','Technician Murugan (Sri Murugan SphereParts, surandai) completed all 4 registration steps and is awaiting approval.','warning','/admin/technicians/1','{\"technician_profile_id\": 1}','SENT','2026-12-27 23:46:03',NULL,NULL,'2026-12-27 23:45:58','2026-12-27 23:46:03'),(3,25,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success',NULL,NULL,'SENT','2026-12-27 23:47:07',NULL,NULL,'2026-12-27 23:47:03','2026-12-27 23:47:07'),(4,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Sri Murugan SphereParts submitted PR-20261228-EADGD (Air Conditioners).','warning','/admin/parts-requests',NULL,'SENT','2026-12-27 23:48:35',NULL,NULL,'2026-12-27 23:48:31','2026-12-27 23:48:35'),(5,25,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261228-R1-OHPL for PR-20261228-EADGD is ready for review (Rs. 1818).','info','/technician/quotations',NULL,'SENT','2026-12-27 23:53:31',NULL,NULL,'2026-12-27 23:53:27','2026-12-27 23:53:31'),(6,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261228-JWVHO confirmed. Invoice PS-INV-20261228-00001-IZV generated (Payment PENDING).','success','/admin/orders/1',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:53:41','2026-12-27 23:53:41'),(7,25,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261228-JWVHO is confirmed. Invoice PS-INV-20261228-00001-IZV is available under My Orders.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:53:41','2026-12-27 23:53:41'),(8,25,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261228-JWVHO has been SHIPPED. View packing video in Order Details.','info','/technician/orders/1',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:55:08','2026-12-27 23:55:08'),(9,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261228-JWVHO marked DELIVERED by technician. Review: thank u nice product','success','/admin/orders/1',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:55:50','2026-12-27 23:55:50'),(10,25,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261228-JWVHO has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-27 23:56:32','2026-12-27 23:56:32'),(11,26,'TECHNICIAN_REGISTERED','Registration Completed','Registration successful. Your account is waiting for Super Admin approval.','info',NULL,NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:09:26','2026-12-28 00:09:26'),(12,1,'TECHNICIAN_REGISTERED','New Technician Registration Completed','Technician Arun Kumar (Arun SphereParts, Surandai) completed all 4 registration steps and is awaiting approval.','warning','/admin/technicians/2','{\"technician_profile_id\": 2}','SENT','2026-12-28 00:09:30',NULL,NULL,'2026-12-28 00:09:26','2026-12-28 00:09:30'),(13,26,'TECHNICIAN_APPROVED','Account Verified','Congratulations! Your workshop account has been verified. You can now submit spare parts requests.','success',NULL,NULL,'SENT','2026-12-28 00:10:00',NULL,NULL,'2026-12-28 00:09:56','2026-12-28 00:10:00'),(14,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-NDCFC (Air Conditioners).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 00:17:33',NULL,NULL,'2026-12-28 00:17:29','2026-12-28 00:17:33'),(15,26,'QUOTATION_RECEIVED','New Quotation Ready','Quotation QT-20261228-R1-JRUL for PR-20261228-NDCFC is ready for review (Rs. 1818).','info','/technician/quotations',NULL,'SENT','2026-12-28 00:18:39',NULL,NULL,'2026-12-28 00:18:35','2026-12-28 00:18:39'),(16,1,'QUOTATION_ACCEPTED','Quotation Accepted & Order Confirmed','Order ORD-20261228-APFUG confirmed. Invoice PS-INV-20261228-00002-IQB generated (Payment PENDING).','success','/admin/orders/2',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:18:54','2026-12-28 00:18:54'),(17,26,'ORDER_CONFIRMED','Order Confirmed & Invoice Ready','Order ORD-20261228-APFUG is confirmed. Invoice PS-INV-20261228-00002-IQB is available under My Orders.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:18:54','2026-12-28 00:18:54'),(18,26,'ORDER_DISPATCHED','Order Shipped','Order ORD-20261228-APFUG has been SHIPPED. View packing video in Order Details.','info','/technician/orders/2',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:19:36','2026-12-28 00:19:36'),(19,1,'DELIVERY_CONFIRMED','Order Delivered — Review Submitted','Order ORD-20261228-APFUG marked DELIVERED by technician. Review: nice product','success','/admin/orders/2',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:20:38','2026-12-28 00:20:38'),(20,26,'PAYMENT_VERIFIED','Payment Confirmed','Payment for order ORD-20261228-APFUG has been confirmed as SUCCESS.','success','/technician/orders',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 00:20:56','2026-12-28 00:20:56'),(21,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-BQXI9 (LG ac compossor).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 02:03:12',NULL,NULL,'2026-12-28 02:03:07','2026-12-28 02:03:12'),(22,1,'CHAT_MESSAGE','Message from Arun Kumar','Arun Kumar: எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு','info','/admin/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 02:09:06','2026-12-28 02:09:06'),(23,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-68NZ4 (LG).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 02:09:51',NULL,NULL,'2026-12-28 02:09:47','2026-12-28 02:09:51'),(24,1,'CHAT_MESSAGE','Message from Arun Kumar','Arun Kumar: Parts Request Submitted: PR-20261228-68NZ4 (LG – Spare Part – Qty: 2)','info','/admin/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 02:09:52','2026-12-28 02:09:52'),(25,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-39D9S (Fan Motor).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 04:26:58',NULL,NULL,'2026-12-28 04:26:54','2026-12-28 04:26:58'),(26,1,'CHAT_MESSAGE','Message from Arun Kumar','Arun Kumar: Parts Request Submitted: PR-20261228-39D9S (Fan Motor – Qty: 2)','info','/admin/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 04:26:59','2026-12-28 04:26:59'),(27,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-UUCD7 (Drain Pump).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 04:49:17',NULL,NULL,'2026-12-28 04:49:12','2026-12-28 04:49:17'),(28,1,'CHAT_MESSAGE','Message from Arun Kumar','Arun Kumar: Parts Request Submitted: PR-20261228-UUCD7 (Drain Pump – Qty: 1)','info','/admin/chat/direct',NULL,'SKIPPED',NULL,NULL,NULL,'2026-12-28 04:49:18','2026-12-28 04:49:18'),(29,1,'PARTS_REQUEST_SUBMITTED','New Parts Request','Arun SphereParts submitted PR-20261228-EHJJH (Drain Pump).','warning','/admin/parts-requests',NULL,'SENT','2026-12-28 05:03:15',NULL,NULL,'2026-12-28 05:03:10','2026-12-28 05:03:15');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,'AC Compressor','LG','VR-AC-001',1,1,1800.00,1.00,18.00,1818.00,'2026-12-27 23:53:40','2026-12-27 23:53:40'),(2,2,1,'AC Compressor','LG','VR-AC-001',1,1,1800.00,1.00,18.00,1818.00,'2026-12-28 00:18:53','2026-12-28 00:18:53');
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
  `gst_applicable` tinyint(1) NOT NULL DEFAULT '1',
  `gstin` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'ORD-20261228-JWVHO',1,1,1,1800.00,1,NULL,18.00,0.00,0.00,1818.00,'main road surandai, surandai, tenkasi, Tamil Nadu, 878898','Murugan','9080280818','DELIVERED','SUCCESS','2026-12-27 23:53:40','2026-12-27 23:55:05','2026-12-27 23:56:31','2026-12-27 23:56:31',1,'2026-12-27 23:55:08','2026-12-27 23:55:08','2026-12-27 23:55:50','thank u nice product',NULL,NULL,NULL,NULL,'2026-12-27 23:53:40','2026-12-27 23:56:31',NULL),(2,'ORD-20261228-APFUG',2,2,2,1800.00,1,NULL,18.00,0.00,0.00,1818.00,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','DELIVERED','SUCCESS','2026-12-28 00:18:53','2026-12-28 00:19:29','2026-12-28 00:20:55','2026-12-28 00:20:55',1,'2026-12-28 00:19:36','2026-12-28 00:19:36','2026-12-28 00:20:38','nice product',NULL,NULL,NULL,NULL,'2026-12-28 00:18:53','2026-12-28 00:20:55',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `otp_verifications`
--

LOCK TABLES `otp_verifications` WRITE;
/*!40000 ALTER TABLE `otp_verifications` DISABLE KEYS */;
INSERT INTO `otp_verifications` VALUES (1,'9080280818','TECHNICIAN_REGISTRATION','$2y$12$j9dg45SclafhBInZ/QaPue7C72dXX63V7jk6dt0fBtFHozsrZLBEW','2026-12-27 23:46:39',0,5,'2026-12-27 23:41:54','2026-12-27 23:41:51','$2y$12$ks.TBAZQXYgmvvQzY0T9oeiUXp4W/if1ZOdCWLkUNJvK5vIHsswcu','2026-12-28 00:11:51',NULL,'local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-27 23:41:39','2026-12-27 23:41:51'),(2,'9080280818','TECHNICIAN_REGISTRATION','$2y$12$x6YpuXLxtbmhXgjAu1i/kOBITH.phUM.RxSxo.lqf/g.yOt.XZqgS','2026-12-27 23:47:58',0,5,'2026-12-27 23:43:13','2026-12-27 23:43:11','$2y$12$BpmW7VwME5uSUXl0s5mDEebe.uvvf7vv/YsVl5CwsmAaVgwPYOL9q','2026-12-28 00:13:11','2026-12-27 23:45:14','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-27 23:42:59','2026-12-27 23:45:14'),(3,'8525838636','TECHNICIAN_REGISTRATION','$2y$12$3CqDzyrDUfwYSZDT6wMs5O334VOUCQySOiRlQdrWVS6dhXtuOkW8i','2026-12-28 00:12:06',0,5,'2026-12-28 00:07:21','2026-12-28 00:07:13','$2y$12$VXQ7q1CPPnw6rNQ67vn/nOWgqIahEW0zj1yAcw7QYk6F0wf9b6rry','2026-12-28 00:37:13','2026-12-28 00:08:52','local_dev_ui','DEV_LOCAL_ONLY','127.0.0.1','2026-12-28 00:07:06','2026-12-28 00:08:52');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packing_evidence`
--

LOCK TABLES `packing_evidence` WRITE;
/*!40000 ALTER TABLE `packing_evidence` DISABLE KEYS */;
INSERT INTO `packing_evidence` VALUES (1,1,1,1,0,1,1,'PACKING_VIDEO','private','packing/1/17708345-45e5-4c70-b55f-a3c8fe053acc.webm','4520154-hd_1920_1080_30fps-compressed.webm','video/webm',1061294,'UPLOAD',NULL,1,'2026-12-27 23:55:05','2026-12-27 23:55:08'),(2,2,2,1,0,1,1,'PACKING_VIDEO','private','packing/2/f6f2cdbe-6456-44f1-a4ff-9704664d4b2a.webm','4520154-hd_1920_1080_30fps-compressed.webm','video/webm',1045296,'UPLOAD',NULL,1,'2026-12-28 00:19:29','2026-12-28 00:19:36');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `part_categories`
--

LOCK TABLES `part_categories` WRITE;
/*!40000 ALTER TABLE `part_categories` DISABLE KEYS */;
INSERT INTO `part_categories` VALUES (1,NULL,'Air Conditioners','air-conditioners',NULL,18.00,'Air conditioner units and spare parts.',1,'2026-12-27 23:31:14','2026-12-27 23:31:14',NULL),(2,NULL,'Washing Machines','washing-machines',NULL,18.00,'Washing machine units and spare parts.',1,'2026-12-27 23:31:14','2026-12-27 23:31:14',NULL),(3,1,'AC Spare Parts','ac-spare-parts',NULL,18.00,'Spare parts for Air Conditioners.',1,'2026-12-27 23:31:14','2026-12-27 23:31:14',NULL),(4,2,'Washing Machine Spare Parts','washing-machine-spare-parts',NULL,18.00,'Spare parts for Washing Machines.',1,'2026-12-27 23:31:14','2026-12-27 23:31:14',NULL),(5,NULL,'Refrigerator','refrigerator-2ynu',NULL,0.00,NULL,1,'2026-12-28 00:11:19','2026-12-28 00:11:19',NULL),(6,5,'Compressor','refrigerator-compressor-nc37',NULL,0.00,NULL,1,'2026-12-28 00:11:34','2026-12-28 00:11:34',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts`
--

LOCK TABLES `parts` WRITE;
/*!40000 ALTER TABLE `parts` DISABLE KEYS */;
INSERT INTO `parts` VALUES (1,1,'Air Conditioners',3,'AC Spare Parts','AC Compressor','LG','VR-AC-001','Air Conditioners',NULL,NULL,NULL,1.00,'OEM_NEW','Nos',1800.00,1400.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'AC Compressor spare part.',NULL,NULL,1,0,'2026-12-27 23:31:14','2026-12-27 23:34:08',NULL),(2,2,'Washing Machines',4,'Washing Machine Spare Parts','Washing Machine Drain Pump','LG','VR-WM-001','Washing Machines',NULL,NULL,NULL,1.00,'OEM_NEW','Nos',2000.00,1500.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,'Washing Machine Drain Pump spare part.',NULL,NULL,1,0,'2026-12-27 23:31:14','2026-12-27 23:33:59',NULL),(3,1,'Air Conditioners',3,'AC Spare Parts','Fan Motor','LG','AC0002','new',NULL,NULL,NULL,18.00,'NEW','Nos',1500.00,2000.00,NULL,'OUR_STOCK','IN_STOCK',NULL,NULL,NULL,'sphere-parts/6d7ccded-51d1-48bb-87c5-c330b991a666.jpg','[{\"id\": \"16db6a9c-36d5-4a73-9e04-27908c96ef9e\", \"file_path\": \"sphere-parts/6d7ccded-51d1-48bb-87c5-c330b991a666.jpg\", \"file_size\": 70906, \"mime_type\": \"image/jpeg\", \"is_primary\": true, \"original_name\": \"oojhIMq6ONjFyTGPUcoQj2ZLiRC_p4qhhGtSCHG2jd-0gs8TsbfLGn2F6Sn0PGBzWjVJbt4ocKgB_7icTkpij-KTbFyWbRPBTAwgsunMCgs6I8sGHkTcQJ1VTvqAJvrxJIJWHAB8p-ZQ-DIgD9l2A2\"}]',1,0,'2026-12-28 00:13:38','2026-12-28 00:13:38',NULL);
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
  `ai_suggested_fields` json DEFAULT NULL,
  `voice_notes` json DEFAULT NULL,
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_request_items`
--

LOCK TABLES `parts_request_items` WRITE;
/*!40000 ALTER TABLE `parts_request_items` DISABLE KEYS */;
INSERT INTO `parts_request_items` VALUES (1,1,NULL,'Air Conditioners','Air Conditioners','AC Spare Parts','Air Conditioners',1,0,'AC Compressor','LG','VR-AC-001',1,NULL,'ANY',NULL,'[{\"id\": \"fdf5973f-f5d3-40ea-9062-38101fbd4cb7\", \"file_path\": \"requests/1/e3126511-6739-496c-8e73-175591fba44a.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"Inlet_Water_Valve.jpg\"}]',NULL,NULL,0,'2026-12-27 23:48:31','2026-12-27 23:48:36'),(2,2,NULL,'Air Conditioners','Air Conditioners','AC Spare Parts','Air Conditioners',1,0,'AC Compressor','LG','VR-AC-001',1,NULL,'ANY',NULL,'[{\"id\": \"42c8ca5b-08af-4e74-a05d-511100a3d91a\", \"file_path\": \"requests/2/3439ce85-1c95-4618-8570-cfc4da20351e.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"oojhIMq6ONjFyTGPUcoQj2ZLiRC_p4qhhGtSCHG2jd-0gs8TsbfLGn2F6Sn0PGBzWjVJbt4ocKgB_7icTkpij-KTbFyWbRPBTAwgsunMCgs6I8sGHkTcQJ1VTvqAJvrxJIJWHAB8p-ZQ-DIgD9l2A2\"}]',NULL,NULL,0,'2026-12-28 00:17:29','2026-12-28 00:17:35'),(3,3,NULL,'LG ac compossor',NULL,NULL,NULL,NULL,1,'ac compossor','LG',NULL,2,NULL,'ANY',NULL,'[{\"id\": \"8dbba708-f4f8-4fa0-a6a0-2dac94d6d481\", \"file_path\": \"requests/3/84a4eaab-5b31-4e55-bb82-e4ea662029c2.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"damaged_part\", \"original_name\": \"oojhIMq6ONjFyTGPUcoQj2ZLiRC_p4qhhGtSCHG2jd-0gs8TsbfLGn2F6Sn0PGBzWjVJbt4ocKgB_7icTkpij-KTbFyWbRPBTAwgsunMCgs6I8sGHkTcQJ1VTvqAJvrxJIJWHAB8p-ZQ-DIgD9l2A2\"}]',NULL,'[{\"id\": \"b5eb1e52-3984-4290-b4a1-f69c6aad2436\", \"item_id\": 3, \"image_id\": null, \"file_path\": \"requests/3/voice/802a55e4-6c14-4ca4-a07e-7889c5a96076.webm\", \"file_size\": 490573, \"mime_type\": \"video/webm\", \"transcript\": \"எனக்கு  எல்ஜி பிராண்ட் ல ஏசி கம்போசர் வேணும் அதோட இன்ச் 23.5  இன்செஸ்ட் 2 குவான்டிட்டி\", \"uploaded_at\": \"2026-12-28T07:33:12+00:00\", \"original_name\": \"vrepair-voice-1798443007707.webm\", \"duration_seconds\": 31}, {\"id\": \"d9f090cd-b9f2-4bca-8ee6-d862349b1c46\", \"item_id\": 3, \"image_id\": \"8dbba708-f4f8-4fa0-a6a0-2dac94d6d481\", \"file_path\": \"requests/3/voice/ce1fe591-d2f1-45d2-b549-fc72209d81ff.webm\", \"file_size\": 138747, \"mime_type\": \"video/webm\", \"transcript\": null, \"uploaded_at\": \"2026-12-28T07:33:13+00:00\", \"original_name\": \"vrepair-voice-1798443054967.webm\", \"duration_seconds\": 9}]',0,'2026-12-28 02:03:07','2026-12-28 02:03:13'),(4,4,NULL,'LG',NULL,NULL,NULL,NULL,1,'Spare Part (Chat / Voice)','LG',NULL,2,NULL,'ANY',NULL,'[{\"id\": \"5c477cf3-357e-4892-9175-6b023599cbb2\", \"file_path\": \"requests/4/2ab5403f-818d-4ed7-be77-7529f570bee5.jpg\", \"mime_type\": \"image/jpeg\", \"photo_type\": \"reference_image\", \"original_name\": \"oojhIMq6ONjFyTGPUcoQj2ZLiRC_p4qhhGtSCHG2jd-0gs8TsbfLGn2F6Sn0PGBzWjVJbt4ocKgB_7icTkpij-KTbFyWbRPBTAwgsunMCgs6I8sGHkTcQJ1VTvqAJvrxJIJWHAB8p-ZQ-DIgD9l2A2\"}]',NULL,'[{\"id\": \"5d8ef729-0406-4f3c-ab04-38e033df98ea\", \"item_id\": 4, \"image_id\": null, \"file_path\": \"requests/4/voice/dad7fc77-28a5-4f99-ba53-129f9e08c391.webm\", \"file_size\": 219197, \"mime_type\": \"video/webm\", \"transcript\": \"எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு\", \"uploaded_at\": \"2026-12-28T07:39:52+00:00\", \"original_name\": \"vrepair-voice-1798443270592.webm\", \"duration_seconds\": 14}]',0,'2026-12-28 02:09:47','2026-12-28 02:09:52'),(5,5,NULL,'Fan Motor','Air Conditioner',NULL,NULL,NULL,1,'Fan Motor',NULL,NULL,2,NULL,'ANY',NULL,NULL,'{\"brand\": null, \"quantity\": 2, \"part_name\": \"Fan Motor\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Air Conditioner\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"ஏசிக்கு பேன் மோட்டார் வேணும் இரண்டு\", \"corrected_transcript\": null}','[{\"id\": \"b4906f79-ed32-4ec1-a005-4393cef7c936\", \"item_id\": 5, \"image_id\": null, \"file_path\": \"requests/5/voice/7322b5bb-8435-4dd9-941d-afc6896b4e98.webm\", \"file_size\": 129055, \"mime_type\": \"video/webm\", \"transcript\": \"ஏசிக்கு பேன் மோட்டார் வேணும் இரண்டு\", \"uploaded_at\": \"2026-12-28T09:56:59+00:00\", \"original_name\": \"vrepair-voice-1798451799824.webm\", \"duration_seconds\": 8}]',0,'2026-12-28 04:26:54','2026-12-28 04:26:59'),(6,6,NULL,'Drain Pump','Washing Machine',NULL,NULL,NULL,1,'Drain Pump',NULL,NULL,1,NULL,'ANY',NULL,NULL,'{\"brand\": null, \"quantity\": 1, \"part_name\": \"Drain Pump\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Washing Machine\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"வாஷிங் மெஷின் டிரைனிங் ஃபார்ம் ஒன்று வேண்டும்\", \"corrected_transcript\": \"வாஷிங் மெஷின் Drain Pump ஒன்று வேண்டும்\"}','[{\"id\": \"890577a7-cb16-4fff-8d28-d65f03946493\", \"item_id\": 6, \"image_id\": null, \"file_path\": \"requests/6/voice/e535d50d-4510-4457-ab92-a1ea8661241f.webm\", \"file_size\": 123243, \"mime_type\": \"video/webm\", \"transcript\": \"வாஷிங் மெஷின் Drain Pump ஒன்று வேண்டும்\", \"uploaded_at\": \"2026-12-28T10:19:17+00:00\", \"original_name\": \"vrepair-voice-1798453071915.webm\", \"duration_seconds\": 8}]',0,'2026-12-28 04:49:12','2026-12-28 04:49:17'),(7,7,NULL,'Drain Pump','Washing Machine',NULL,NULL,NULL,1,'Drain Pump',NULL,NULL,1,NULL,'ANY',NULL,NULL,'{\"brand\": null, \"quantity\": 1, \"part_name\": \"Drain Pump\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Washing Machine\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"வாஷிங் மெஷினுக்கு ஒரு டிராயிங் வேணும்\", \"corrected_transcript\": \"வாஷிங் மெஷினுக்கு ஒரு  டிரெயின் பம்ப்  வேணும்\"}','[{\"id\": \"d3e18c04-da98-4982-8d25-ee025880f743\", \"item_id\": 7, \"image_id\": null, \"file_path\": \"requests/7/voice/e0e11533-de8b-4750-aefd-0d5a8a8b2501.webm\", \"file_size\": 140679, \"mime_type\": \"video/webm\", \"transcript\": \"வாஷிங் மெஷினுக்கு ஒரு  டிரெயின் பம்ப்  வேணும்\", \"uploaded_at\": \"2026-12-28T10:33:15+00:00\", \"original_name\": \"vrepair-voice-1798453933993.webm\", \"duration_seconds\": 9}]',0,'2026-12-28 05:03:10','2026-12-28 05:03:15');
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
  `submission_mode` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'FORM',
  `request_language` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ta',
  `voice_transcript` text COLLATE utf8mb4_unicode_ci,
  `voice_recordings` json DEFAULT NULL,
  `ai_extraction` json DEFAULT NULL,
  `ai_provider` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `client_request_key` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `assigned_to` bigint unsigned DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `parts_requests_request_number_unique` (`request_number`),
  UNIQUE KEY `parts_requests_client_request_key_unique` (`client_request_key`),
  KEY `parts_requests_technician_profile_id_foreign` (`technician_profile_id`),
  KEY `parts_requests_vehicle_brand_id_foreign` (`vehicle_brand_id`),
  KEY `parts_requests_vehicle_model_id_foreign` (`vehicle_model_id`),
  KEY `parts_requests_vehicle_variant_id_foreign` (`vehicle_variant_id`),
  KEY `parts_requests_assigned_to_foreign` (`assigned_to`),
  KEY `parts_requests_urgency_index` (`urgency`),
  KEY `parts_requests_status_index` (`status`),
  KEY `parts_requests_equipment_name_index` (`equipment_name`),
  KEY `parts_requests_category_name_index` (`category_name`),
  KEY `parts_requests_submission_mode_index` (`submission_mode`),
  CONSTRAINT `parts_requests_assigned_to_foreign` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_technician_profile_id_foreign` FOREIGN KEY (`technician_profile_id`) REFERENCES `technician_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `parts_requests_vehicle_brand_id_foreign` FOREIGN KEY (`vehicle_brand_id`) REFERENCES `vehicle_brands` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_vehicle_model_id_foreign` FOREIGN KEY (`vehicle_model_id`) REFERENCES `vehicle_models` (`id`) ON DELETE SET NULL,
  CONSTRAINT `parts_requests_vehicle_variant_id_foreign` FOREIGN KEY (`vehicle_variant_id`) REFERENCES `vehicle_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parts_requests`
--

LOCK TABLES `parts_requests` WRITE;
/*!40000 ALTER TABLE `parts_requests` DISABLE KEYS */;
INSERT INTO `parts_requests` VALUES (1,'PR-20261228-EADGD',1,'Air Conditioners','Air Conditioners','AC Spare Parts','LG','Air Conditioners',NULL,NULL,NULL,'LG','Air Conditioners',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'main road surandai, surandai, tenkasi, Tamil Nadu, 878898','Murugan','9080280818','ACCEPTED','FORM','ta',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-27 23:48:31','2026-12-27 23:53:40',NULL),(2,'PR-20261228-NDCFC',2,'Air Conditioners','Air Conditioners','AC Spare Parts','LG','Air Conditioners',NULL,NULL,NULL,'LG','Air Conditioners',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','ACCEPTED','FORM','ta',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-12-28 00:17:29','2026-12-28 00:18:53',NULL),(3,'PR-20261228-BQXI9',2,'LG ac compossor',NULL,NULL,'LG',NULL,NULL,NULL,NULL,'LG','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','SUBMITTED','VOICE_AI','ta','எனக்கு  எல்ஜி பிராண்ட் ல ஏசி கம்போசர் வேணும் அதோட இன்ச் 23.5  இன்செஸ்ட் 2 குவான்டிட்டி','[{\"id\": \"b5eb1e52-3984-4290-b4a1-f69c6aad2436\", \"item_id\": 3, \"image_id\": null, \"file_path\": \"requests/3/voice/802a55e4-6c14-4ca4-a07e-7889c5a96076.webm\", \"file_size\": 490573, \"mime_type\": \"video/webm\", \"transcript\": \"எனக்கு  எல்ஜி பிராண்ட் ல ஏசி கம்போசர் வேணும் அதோட இன்ச் 23.5  இன்செஸ்ட் 2 குவான்டிட்டி\", \"uploaded_at\": \"2026-12-28T07:33:12+00:00\", \"original_name\": \"vrepair-voice-1798443007707.webm\", \"duration_seconds\": 31}, {\"id\": \"d9f090cd-b9f2-4bca-8ee6-d862349b1c46\", \"item_id\": 3, \"image_id\": \"8dbba708-f4f8-4fa0-a6a0-2dac94d6d481\", \"file_path\": \"requests/3/voice/ce1fe591-d2f1-45d2-b549-fc72209d81ff.webm\", \"file_size\": 138747, \"mime_type\": \"video/webm\", \"transcript\": null, \"uploaded_at\": \"2026-12-28T07:33:13+00:00\", \"original_name\": \"vrepair-voice-1798443054967.webm\", \"duration_seconds\": 9}]',NULL,NULL,'558f3be1-0c44-4633-b0e8-3a2a47a53d06',NULL,NULL,NULL,'2026-12-28 02:03:07','2026-12-28 02:03:13',NULL),(4,'PR-20261228-68NZ4',2,'LG',NULL,NULL,'LG',NULL,NULL,NULL,NULL,'LG','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','SUBMITTED','VOICE_AI','ta','எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு','[{\"id\": \"5d8ef729-0406-4f3c-ab04-38e033df98ea\", \"item_id\": 4, \"image_id\": null, \"file_path\": \"requests/4/voice/dad7fc77-28a5-4f99-ba53-129f9e08c391.webm\", \"file_size\": 219197, \"mime_type\": \"video/webm\", \"transcript\": \"எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு\", \"uploaded_at\": \"2026-12-28T07:39:52+00:00\", \"original_name\": \"vrepair-voice-1798443270592.webm\", \"duration_seconds\": 14}]',NULL,NULL,'e6ef3d5b-5f0e-43e8-bc58-4306a3afd5d9',NULL,NULL,NULL,'2026-12-28 02:09:47','2026-12-28 02:09:52',NULL),(5,'PR-20261228-39D9S',2,'Fan Motor','Air Conditioner',NULL,NULL,NULL,NULL,NULL,NULL,'Fan Motor','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','SUBMITTED','VOICE_AI','ta','ஏசிக்கு பேன் மோட்டார் வேணும் இரண்டு','[{\"id\": \"b4906f79-ed32-4ec1-a005-4393cef7c936\", \"item_id\": 5, \"image_id\": null, \"file_path\": \"requests/5/voice/7322b5bb-8435-4dd9-941d-afc6896b4e98.webm\", \"file_size\": 129055, \"mime_type\": \"video/webm\", \"transcript\": \"ஏசிக்கு பேன் மோட்டார் வேணும் இரண்டு\", \"uploaded_at\": \"2026-12-28T09:56:59+00:00\", \"original_name\": \"vrepair-voice-1798451799824.webm\", \"duration_seconds\": 8}]','{\"brand\": null, \"quantity\": 2, \"part_name\": \"Fan Motor\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Air Conditioner\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"ஏசிக்கு பேன் மோட்டார் வேணும் இரண்டு\", \"corrected_transcript\": null}','none','7a819475-5157-414d-96ca-33ee90fb5da9',NULL,NULL,NULL,'2026-12-28 04:26:54','2026-12-28 04:26:59',NULL),(6,'PR-20261228-UUCD7',2,'Drain Pump','Washing Machine',NULL,NULL,NULL,NULL,NULL,NULL,'Drain Pump','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','SUBMITTED','VOICE_AI','ta','வாஷிங் மெஷின் Drain Pump ஒன்று வேண்டும்','[{\"id\": \"890577a7-cb16-4fff-8d28-d65f03946493\", \"item_id\": 6, \"image_id\": null, \"file_path\": \"requests/6/voice/e535d50d-4510-4457-ab92-a1ea8661241f.webm\", \"file_size\": 123243, \"mime_type\": \"video/webm\", \"transcript\": \"வாஷிங் மெஷின் Drain Pump ஒன்று வேண்டும்\", \"uploaded_at\": \"2026-12-28T10:19:17+00:00\", \"original_name\": \"vrepair-voice-1798453071915.webm\", \"duration_seconds\": 8}]','{\"brand\": null, \"quantity\": 1, \"part_name\": \"Drain Pump\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Washing Machine\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"வாஷிங் மெஷின் டிரைனிங் ஃபார்ம் ஒன்று வேண்டும்\", \"corrected_transcript\": \"வாஷிங் மெஷின் Drain Pump ஒன்று வேண்டும்\"}','none','a9cdb5a8-7fe2-4df7-9891-5ea1abba32a8',NULL,NULL,NULL,'2026-12-28 04:49:12','2026-12-28 04:49:17',NULL),(7,'PR-20261228-EHJJH',2,'Drain Pump','Washing Machine',NULL,NULL,NULL,NULL,NULL,NULL,'Drain Pump','General',NULL,NULL,NULL,NULL,'NORMAL',NULL,NULL,'Main Road, Surandai, Surandai, Tenkasu, Tamil Nadu, 627859','Arun Kumar','8525838636','SUBMITTED','VOICE_AI','ta','வாஷிங் மெஷினுக்கு ஒரு  டிரெயின் பம்ப்  வேணும்','[{\"id\": \"d3e18c04-da98-4982-8d25-ee025880f743\", \"item_id\": 7, \"image_id\": null, \"file_path\": \"requests/7/voice/e0e11533-de8b-4750-aefd-0d5a8a8b2501.webm\", \"file_size\": 140679, \"mime_type\": \"video/webm\", \"transcript\": \"வாஷிங் மெஷினுக்கு ஒரு  டிரெயின் பம்ப்  வேணும்\", \"uploaded_at\": \"2026-12-28T10:33:15+00:00\", \"original_name\": \"vrepair-voice-1798453933993.webm\", \"duration_seconds\": 9}]','{\"brand\": null, \"quantity\": 1, \"part_name\": \"Drain Pump\", \"confidence\": \"medium\", \"model_number\": null, \"category_name\": \"Washing Machine\", \"parsed_source\": \"transcript_parser\", \"needs_clarification\": false, \"original_transcript\": \"வாஷிங் மெஷினுக்கு ஒரு டிராயிங் வேணும்\", \"corrected_transcript\": \"வாஷிங் மெஷினுக்கு ஒரு  டிரெயின் பம்ப்  வேணும்\"}','free-local','3e4434d0-c715-416b-b43d-868125a791a7',NULL,NULL,NULL,'2026-12-28 05:03:10','2026-12-28 05:03:15',NULL);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (76,'App\\Models\\User',1,'partsphere-web','daf0a6c389f33666c500f93d66ee30c86f4904f730f0508eff994f88a5a4b064','[\"admin:*\"]','2026-12-28 05:15:25',NULL,'2026-12-27 23:25:16','2026-12-28 05:15:25'),(78,'App\\Models\\User',25,'partsphere-web','b68d029dfe613d7624ba502a80d455c9ff26d6c5cd3f34e64d3d07cdeba7319b','[\"technician:*\"]','2026-12-27 23:58:34',NULL,'2026-12-27 23:47:35','2026-12-27 23:58:34'),(80,'App\\Models\\User',26,'partsphere-web','585d7042d645d8ddb44e61687daee21d307cacde3bfb15cec196ed7bf66cfd87','[\"technician:*\"]','2026-12-28 05:15:23',NULL,'2026-12-28 00:10:30','2026-12-28 05:15:23');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation_items`
--

LOCK TABLES `quotation_items` WRITE;
/*!40000 ALTER TABLE `quotation_items` DISABLE KEYS */;
INSERT INTO `quotation_items` VALUES (1,1,1,1,'AC Compressor','LG','VR-AC-001',NULL,NULL,1,1800.00,1.00,18.00,1818.00,'WAREHOUSE','2026-12-27 23:53:27','2026-12-27 23:53:27'),(2,2,2,1,'AC Compressor','LG','VR-AC-001',NULL,NULL,1,1800.00,1.00,18.00,1818.00,'WAREHOUSE','2026-12-28 00:18:35','2026-12-28 00:18:35');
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
  `gst_applicable` tinyint(1) NOT NULL DEFAULT '1',
  `gstin` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotations`
--

LOCK TABLES `quotations` WRITE;
/*!40000 ALTER TABLE `quotations` DISABLE KEYS */;
INSERT INTO `quotations` VALUES (1,'QT-20261228-R1-OHPL',1,1,1,NULL,1800.00,1,NULL,18.00,0.00,0.00,1818.00,'2027-01-04','ACCEPTED',NULL,NULL,NULL,'2026-12-27 23:53:27','2026-12-27 23:53:40',1,'2026-12-27 23:53:27','2026-12-27 23:53:40',NULL),(2,'QT-20261228-R1-JRUL',2,2,1,NULL,1800.00,1,NULL,18.00,0.00,0.00,1818.00,'2027-01-04','ACCEPTED',NULL,NULL,NULL,'2026-12-28 00:18:35','2026-12-28 00:18:53',1,'2026-12-28 00:18:35','2026-12-28 00:18:53',NULL);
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
INSERT INTO `settings` VALUES (1,'company_name','company','VRepair','string','Company Name','Displayed on quotations, proforma invoices, and final tax invoices.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(2,'company_tagline','company','Verified Parts. Trusted Repairs.','string','Company Tagline','Brand tagline used across documents.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(3,'company_gstin','company','','string','Company GSTIN','15-character Goods and Services Tax Identification Number.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(4,'company_address','company','','string','Registered Office Address','Legal billing address shown on invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(5,'default_gst_rate','tax_invoicing','18','decimal','Default GST Rate (%)','Fallback GST percentage for spare parts.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(6,'proforma_invoice_prefix','tax_invoicing','PS-PI-','string','Proforma Invoice Prefix','Unique prefix for pre-payment proforma invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(7,'final_invoice_prefix','tax_invoicing','PS-INV-','string','Final Invoice Prefix','Unique prefix for post-payment final tax invoices.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(8,'quotation_validity_days','operations','7','integer','Quotation Validity (Days)','Default number of days a quotation remains valid.',0,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(9,'payment_upi_enabled','offline_payments','true','boolean','Allow UPI Offline Payments','Requires manual Super Admin verification against actual bank/UPI statement.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(10,'payment_bank_transfer_enabled','offline_payments','true','boolean','Allow Bank Transfer (NEFT/RTGS/IMPS)','Requires manual Super Admin transaction verification.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(11,'payment_cash_enabled','offline_payments','false','boolean','Allow Cash Payments','Optional offline payment method controlled strictly by Super Admin.',1,NULL,'2026-12-23 04:50:44','2026-12-23 04:50:44'),(12,'theme_primary_color','appearance','#102A35','string','Primary Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-26 03:26:24'),(13,'theme_accent_color','appearance','#147D72','string','Accent Colour',NULL,1,1,'2026-12-23 21:00:32','2026-12-26 03:26:24');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipments`
--

LOCK TABLES `shipments` WRITE;
/*!40000 ALTER TABLE `shipments` DISABLE KEYS */;
INSERT INTO `shipments` VALUES (1,1,NULL,NULL,'2026-12-28',NULL,'2026-12-28','DELIVERED',NULL,1,'2026-12-27 23:55:08','2026-12-27 23:55:50'),(2,2,NULL,NULL,'2026-12-28',NULL,'2026-12-28','DELIVERED',NULL,1,'2026-12-28 00:19:36','2026-12-28 00:20:38');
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (1,'SUPER_ADMIN_WAREHOUSE_STOCK',2,NULL,'ADJUSTMENT_IN',20,0,20,NULL,NULL,'Stock quantity edited on part \'Washing Machine Drain Pump\' (0 → 20).',1,'2026-12-27 23:33:14','2026-12-27 23:33:14'),(2,'SUPER_ADMIN_WAREHOUSE_STOCK',1,NULL,'ADJUSTMENT_IN',30,0,30,NULL,NULL,'Stock quantity edited on part \'AC Compressor\' (0 → 30).',1,'2026-12-27 23:33:33','2026-12-27 23:33:33'),(3,'SUPER_ADMIN_WAREHOUSE_STOCK',1,NULL,'RESERVATION',1,0,1,'Order',1,'Reserved 1 unit(s) for Order #1.',25,'2026-12-27 23:53:40','2026-12-27 23:53:40'),(4,'SUPER_ADMIN_WAREHOUSE_STOCK',1,NULL,'DISPATCH',-1,30,29,'Order',1,'Dispatched 1 unit(s) for Order #1.',1,'2026-12-27 23:55:08','2026-12-27 23:55:08'),(5,'SUPER_ADMIN_WAREHOUSE_STOCK',3,NULL,'ADJUSTMENT_IN',30,0,30,NULL,NULL,'Initial stock entered while creating part.',1,'2026-12-28 00:13:38','2026-12-28 00:13:38'),(6,'SUPER_ADMIN_WAREHOUSE_STOCK',1,NULL,'RESERVATION',1,0,1,'Order',2,'Reserved 1 unit(s) for Order #2.',26,'2026-12-28 00:18:53','2026-12-28 00:18:53'),(7,'SUPER_ADMIN_WAREHOUSE_STOCK',1,NULL,'DISPATCH',-1,29,28,'Order',2,'Dispatched 1 unit(s) for Order #2.',1,'2026-12-28 00:19:36','2026-12-28 00:19:36');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_documents`
--

LOCK TABLES `technician_documents` WRITE;
/*!40000 ALTER TABLE `technician_documents` DISABLE KEYS */;
INSERT INTO `technician_documents` VALUES (1,1,'LIVE_SELFIE','private','technicians/1/993419af-8f57-437e-a78f-960cb079f700.jpg','live_selfie-1798434935775.jpg','image/jpeg',125907,'eaacbf4c594c634af8ec4a767bd388f81ab2dac3ea0d19951577e6b497c35ec2','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-27 23:47:03','2026-12-27 23:45:36','2026-12-27 23:47:03'),(2,1,'WORKSHOP_FRONT','private','technicians/1/389a8f58-c07c-4889-8f9c-e361dca30419.jpg','Suspension_Rod_Set.jpg','image/jpeg',59519,'efae6c3d3c35509512e4d1f800ee8c07166a0244230c4ef2a268564e3c5204fa','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-27 23:47:03','2026-12-27 23:45:45','2026-12-27 23:47:03'),(3,1,'VISITING_CARD','private','technicians/1/7d3713c6-bb59-4d39-8803-790a6110097b.jpg','Inlet_Water_Valve.jpg','image/jpeg',19227,'f232f4897764ee3c24888212c299e1714cc0d16ebe9734a06680e8b5807f52cc','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-27 23:47:03','2026-12-27 23:45:49','2026-12-27 23:47:03'),(4,1,'IDENTITY_PROOF','private','technicians/1/aa1c210f-a080-4750-b871-77d8d8431d38.jpg','Drain_Pump.jpg','image/jpeg',48896,'074931a2847143052bd315d2c54076a7b402aca8c8270eaefe9ca90cc38bb071','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-27 23:47:03','2026-12-27 23:45:54','2026-12-27 23:47:03'),(5,2,'LIVE_SELFIE','private','technicians/2/991e134c-64d7-4170-a00d-106b3e0de36a.jpg','live_selfie-1798436346595.jpg','image/jpeg',135698,'50d261b42612f726b8cfb1ff24e967cbec042224113a776b0e52aca0b9fa14c7','CAMERA','{\"facing_mode\": \"user\", \"camera_label\": \"Integrated Webcam (0c45:6717)\", \"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-28 00:09:55','2026-12-28 00:09:07','2026-12-28 00:09:55'),(6,2,'WORKSHOP_FRONT','private','technicians/2/b0e8ed20-289f-4ef9-9d2c-05f7552f34fb.jpg','Door_Lock_Switch.jpg','image/jpeg',20161,'2dc332da5fb570cc2cfc68e559eb843d65de6470a819e0077eb910ff36cee9b1','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-28 00:09:55','2026-12-28 00:09:14','2026-12-28 00:09:55'),(7,2,'VISITING_CARD','private','technicians/2/20b00c74-afc1-4ab3-a6f2-5004f8ef2c6c.jpg','Inlet_Water_Valve.jpg','image/jpeg',19227,'f232f4897764ee3c24888212c299e1714cc0d16ebe9734a06680e8b5807f52cc','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-28 00:09:55','2026-12-28 00:09:18','2026-12-28 00:09:55'),(8,2,'IDENTITY_PROOF','private','technicians/2/c221733e-4e90-4d25-9301-20bee4b10331.jpg','Drain_Pump.jpg','image/jpeg',48896,'074931a2847143052bd315d2c54076a7b402aca8c8270eaefe9ca90cc38bb071','UPLOAD','{\"uploaded_at_client_ip\": \"127.0.0.1\"}','APPROVED',NULL,1,'2026-12-28 00:09:55','2026-12-28 00:09:24','2026-12-28 00:09:55');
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
  `terms_accepted_at` timestamp NULL DEFAULT NULL,
  `terms_version` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_profiles`
--

LOCK TABLES `technician_profiles` WRITE;
/*!40000 ALTER TABLE `technician_profiles` DISABLE KEYS */;
INSERT INTO `technician_profiles` VALUES (1,25,'Sri Murugan SphereParts','main road surandai','surandai','tenkasi','Tamil Nadu','878898',8.9775230,77.4206430,'Surandai busstand, Sivagurunatha Puram, சுரண்டை, Veerakeralamputhur, தென்காசி மாவட்டம், Tamil Nadu, 627859, India',5,NULL,NULL,'VERIFIED',NULL,NULL,'2026-12-27 23:45:58','2026-12-27 23:47:03',NULL,NULL,1,'2026-12-27 23:45:14','2026-12-27 23:47:03',NULL),(2,26,'Arun SphereParts','Main Road, Surandai','Surandai','Tenkasu','Tamil Nadu','627859',8.9777310,77.4202610,'Sivagurunatha Puram, சுரண்டை, Veerakeralamputhur, தென்காசி மாவட்டம், Tamil Nadu, 627859, India',6,NULL,NULL,'VERIFIED',NULL,NULL,'2026-12-28 00:09:26','2026-12-28 00:09:55',NULL,NULL,1,'2026-12-28 00:08:52','2026-12-28 00:09:55',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technician_verifications`
--

LOCK TABLES `technician_verifications` WRITE;
/*!40000 ALTER TABLE `technician_verifications` DISABLE KEYS */;
INSERT INTO `technician_verifications` VALUES (1,1,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',25,'2026-12-27 23:45:14','2026-12-27 23:45:14'),(2,1,'PENDING','PENDING','Technician completed all 4 registration steps and submitted for Super Admin approval.',25,'2026-12-27 23:45:58','2026-12-27 23:45:58'),(3,1,'PENDING','VERIFIED','Status updated to VERIFIED.',1,'2026-12-27 23:47:03','2026-12-27 23:47:03'),(4,2,NULL,'PENDING','Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.',26,'2026-12-28 00:08:52','2026-12-28 00:08:52'),(5,2,'PENDING','PENDING','Technician completed all 4 registration steps and submitted for Super Admin approval.',26,'2026-12-28 00:09:26','2026-12-28 00:09:26'),(6,2,'PENDING','VERIFIED','Status updated to VERIFIED.',1,'2026-12-28 00:09:55','2026-12-28 00:09:55');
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
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'VRepair','subisha2002.m@gmail.com','+91 9999999999','SUPER_ADMIN',1,'2026-12-23 05:17:36','2026-12-23 05:17:36','VERIFIED','$2y$12$cw9Bm2rtsxICgUhXEqPWPOLIbPRtkCebrV0G4zZhKcDp9SIOQImlO',NULL,'2026-12-27 23:25:16','2026-12-28 05:15:22','avatars/1/fb6e45a3-fe35-4b4d-aac1-baf5e8734462.png',0,'2026-12-23 05:48:57',NULL,NULL,NULL,'2026-12-23 04:50:44','2026-12-28 05:15:22',NULL),(25,'Murugan','ganthimurugan1977@gmail.com','9080280818','TECHNICIAN',1,NULL,'2026-12-27 23:43:11','VERIFIED','$2y$12$i8F.VmyOfCSLI3BoYtlbXOo7sgSkOBs7eSpGBw2fHy8zsRNIuRqLC',NULL,'2026-12-27 23:47:35','2026-12-27 23:58:34',NULL,0,NULL,NULL,NULL,NULL,'2026-12-27 23:45:14','2026-12-27 23:58:34',NULL),(26,'Arun Kumar','subipcs@gmail.com','8525838636','TECHNICIAN',1,NULL,'2026-12-28 00:07:13','VERIFIED','$2y$12$y4XTstvqs7EUyF89sTvwVe2an0bvM/4oZLLW7WLOdrqsNmQsQeBXi',NULL,'2026-12-28 00:10:30','2026-12-28 05:15:22',NULL,0,NULL,NULL,NULL,NULL,'2026-12-28 00:08:52','2026-12-28 05:15:22',NULL);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_stock`
--

LOCK TABLES `vendor_stock` WRITE;
/*!40000 ALTER TABLE `vendor_stock` DISABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warehouse_stock`
--

LOCK TABLES `warehouse_stock` WRITE;
/*!40000 ALTER TABLE `warehouse_stock` DISABLE KEYS */;
INSERT INTO `warehouse_stock` VALUES (1,1,NULL,NULL,28,0,0,1400.00,1800.00,'INSPECTED','2026-12-27 23:33:33',1,'2026-12-27 23:31:14','2026-12-28 00:19:36'),(2,2,NULL,NULL,20,0,0,1500.00,2000.00,'INSPECTED','2026-12-27 23:33:14',1,'2026-12-27 23:31:14','2026-12-27 23:33:14'),(3,3,NULL,NULL,30,0,0,2000.00,1500.00,'INSPECTED','2026-12-28 00:13:38',1,'2026-12-28 00:13:38','2026-12-28 00:13:38');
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

-- Dump completed on 2026-12-28 16:15:35
