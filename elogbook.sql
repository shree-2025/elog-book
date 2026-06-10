-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 05, 2026 at 09:30 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `elogbook`
--

-- --------------------------------------------------------

--
-- Table structure for table `aetcom_logs`
--

CREATE TABLE `aetcom_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time DEFAULT '00:00:00',
  `topic` varchar(255) NOT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `aetcom_logs`
--

INSERT INTO `aetcom_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `time`, `topic`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(1, 277, 23, 7, '2026-05-13', '00:00:00', 'dfgfdg', 308, 'APPROVED', 'Approved via dashboard', '2026-06-03 11:34:40', '2026-05-13 10:48:30', '2026-06-03 06:04:40'),
(3, 304, 23, 7, '2026-05-21', '00:00:00', 'Ac1', 275, 'PENDING_FACULTY', NULL, NULL, '2026-05-21 06:47:17', '2026-05-21 06:47:17'),
(4, 277, 23, 7, '2026-06-03', '00:00:00', 'PKOHOH', 308, 'APPROVED', 'Approved via dashboard', '2026-06-03 11:33:33', '2026-06-03 05:52:34', '2026-06-03 06:03:33');

-- --------------------------------------------------------

--
-- Table structure for table `aetcom_skills_logs`
--

CREATE TABLE `aetcom_skills_logs` (
  `id` int(11) NOT NULL,
  `log_id` int(11) NOT NULL,
  `term` varchar(100) DEFAULT NULL,
  `skill_name` varchar(255) NOT NULL,
  `grade_student` varchar(10) DEFAULT NULL,
  `grade_doctor` varchar(10) DEFAULT NULL,
  `grade_team` varchar(10) DEFAULT NULL,
  `grade_person` varchar(10) DEFAULT NULL,
  `grade_dept` varchar(10) DEFAULT NULL,
  `grade_college` varchar(10) DEFAULT NULL,
  `grade_state` varchar(10) DEFAULT NULL,
  `grade_national` varchar(10) DEFAULT NULL,
  `grade_community` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `alumni`
--

CREATE TABLE `alumni` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `batch_year` varchar(50) NOT NULL,
  `current_position` varchar(255) DEFAULT NULL,
  `achievements` text DEFAULT NULL,
  `linkedin_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `alumni`
--

INSERT INTO `alumni` (`id`, `organization_id`, `name`, `email`, `batch_year`, `current_position`, `achievements`, `linkedin_url`, `created_at`) VALUES
(1, 1, 'Dr. Rahul Sharma', 'rahul@example.com', '2018', 'Senior Resident', 'Gold Medalist in Surgery', 'https://linkedin.com', '2026-03-24 09:34:05'),
(4, 1, 'Quia expedita ad et ', 'lakeq@mailinator.com', '2018', 'Nulla aut ipsam tota', 'Nisi explicabo Vel ', 'https://www.wugumof.org.uk', '2026-03-25 10:49:39'),
(5, 1, 'abhishek singh', 'abhishek@gmail.com', '2026-27', 'abcd', 'abcd', '', '2026-04-01 10:48:35'),
(6, 1, 'mukesj', 'mukesh@gmial.com', '2026', 'fdg', 'dfg', '', '2026-05-11 10:07:41');

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` int(11) NOT NULL,
  `role` varchar(20) NOT NULL,
  `department_id` int(11) DEFAULT NULL,
  `organization_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `attachments`
--

CREATE TABLE `attachments` (
  `id` int(11) NOT NULL,
  `submission_type` varchar(50) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `uploader_role` varchar(20) NOT NULL,
  `uploader_id` int(11) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `size_bytes` int(11) NOT NULL,
  `storage_provider` varchar(30) NOT NULL DEFAULT 'local',
  `storage_key` varchar(512) DEFAULT NULL,
  `url` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_trails`
--

CREATE TABLE `audit_trails` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) DEFAULT 1,
  `action` varchar(50) DEFAULT NULL,
  `entity_id` int(11) DEFAULT NULL,
  `entity_type` varchar(50) DEFAULT NULL,
  `actor_id` int(11) DEFAULT NULL,
  `actor_role` varchar(50) DEFAULT NULL,
  `timestamp` timestamp NOT NULL DEFAULT current_timestamp(),
  `details` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `audit_trails`
--

INSERT INTO `audit_trails` (`id`, `organization_id`, `action`, `entity_id`, `entity_type`, `actor_id`, `actor_role`, `timestamp`, `details`) VALUES
(666, 1, 'CREATE', 198, 'LOG', 244, 'STUDENT', '2026-04-17 09:59:36', 'Created log (ID 198); status set to DRAFT'),
(667, 1, 'SUBMIT', 198, 'LOG', 244, 'STUDENT', '2026-04-17 09:59:36', 'Submitted log 198 for faculty review'),
(668, 1, 'CREATE', 199, 'LOG', 244, 'STUDENT', '2026-04-17 09:59:39', 'Created log (ID 199); status set to DRAFT'),
(669, 1, 'SUBMIT', 199, 'LOG', 244, 'STUDENT', '2026-04-17 09:59:39', 'Submitted log 199 for faculty review'),
(670, 1, 'UPDATE', 199, 'LOG', 244, 'STUDENT', '2026-04-17 10:00:01', 'Updated log 199; status reset to DRAFT'),
(671, 1, 'SUBMIT', 199, 'LOG', 244, 'STUDENT', '2026-04-17 10:00:01', 'Submitted log 199 for faculty review'),
(672, 1, 'APPROVED', 198, 'LOG', 242, 'HOD', '2026-04-17 10:01:01', 'Changed status to APPROVED. Remarks: '),
(673, 1, 'APPROVED', 199, 'LOG', 242, 'HOD', '2026-04-17 10:01:07', 'Changed status to APPROVED. Remarks: '),
(674, 1, 'CREATE', 200, 'LOG', 244, 'STUDENT', '2026-04-17 12:01:56', 'Created log (ID 200); status set to DRAFT'),
(675, 1, 'SUBMIT', 200, 'LOG', 244, 'STUDENT', '2026-04-17 12:01:56', 'Submitted log 200 for faculty review'),
(676, 1, 'DELETE_DRAFT', 200, 'LOG', 244, 'STUDENT', '2026-04-17 12:01:59', 'Deleted draft log 200'),
(677, 1, 'CREATE', 201, 'LOG', 244, 'STUDENT', '2026-04-17 12:02:02', 'Created log (ID 201); status set to DRAFT'),
(678, 1, 'SUBMIT', 201, 'LOG', 244, 'STUDENT', '2026-04-17 12:02:02', 'Submitted log 201 for faculty review'),
(679, 1, 'CREATE', 202, 'LOG', 244, 'STUDENT', '2026-04-17 12:06:12', 'Created log (ID 202); status set to DRAFT'),
(680, 1, 'SUBMIT', 202, 'LOG', 244, 'STUDENT', '2026-04-17 12:06:12', 'Submitted log 202 for faculty review'),
(681, 1, 'UPDATE', 202, 'LOG', 244, 'STUDENT', '2026-04-17 12:06:23', 'Updated log 202; status reset to DRAFT'),
(682, 1, 'SUBMIT', 202, 'LOG', 244, 'STUDENT', '2026-04-17 12:06:24', 'Submitted log 202 for faculty review'),
(683, 1, 'CREATE', 203, 'LOG', 244, 'STUDENT', '2026-04-17 12:17:54', 'Created log (ID 203); status set to DRAFT'),
(684, 1, 'SUBMIT', 203, 'LOG', 244, 'STUDENT', '2026-04-17 12:17:54', 'Submitted log 203 for faculty review'),
(685, 1, 'UPDATE', 203, 'LOG', 244, 'STUDENT', '2026-04-17 12:21:58', 'Updated log 203; status reset to DRAFT'),
(686, 1, 'SUBMIT', 203, 'LOG', 244, 'STUDENT', '2026-04-17 12:21:58', 'Submitted log 203 for faculty review'),
(687, 1, 'UPDATE', 201, 'LOG', 244, 'STUDENT', '2026-04-17 12:25:22', 'Updated log 201; status reset to DRAFT'),
(688, 1, 'SUBMIT', 201, 'LOG', 244, 'STUDENT', '2026-04-17 12:25:22', 'Submitted log 201 for faculty review'),
(689, 1, 'CREATE', 204, 'LOG', 244, 'STUDENT', '2026-04-20 11:11:22', 'Created log (ID 204); status set to DRAFT'),
(690, 1, 'SUBMIT', 204, 'LOG', 244, 'STUDENT', '2026-04-20 11:11:22', 'Submitted log 204 for faculty review'),
(691, 1, 'CREATE', 205, 'LOG', 244, 'STUDENT', '2026-04-20 11:11:31', 'Created log (ID 205); status set to DRAFT'),
(692, 1, 'SUBMIT', 205, 'LOG', 244, 'STUDENT', '2026-04-20 11:11:31', 'Submitted log 205 for faculty review'),
(693, 1, 'CREATE', 206, 'LOG', 244, 'STUDENT', '2026-04-20 11:43:54', 'Created log (ID 206); status set to DRAFT'),
(694, 1, 'SUBMIT', 206, 'LOG', 244, 'STUDENT', '2026-04-20 11:43:54', 'Submitted log 206 for faculty review'),
(695, 1, 'DELETE_DRAFT', 205, 'LOG', 244, 'STUDENT', '2026-04-20 11:44:17', 'Deleted draft log 205'),
(696, 1, 'DELETE_DRAFT', 204, 'LOG', 244, 'STUDENT', '2026-04-20 11:44:19', 'Deleted draft log 204'),
(697, 1, 'CREATE', 207, 'LOG', 244, 'STUDENT', '2026-04-20 12:42:57', 'Created log (ID 207); status set to DRAFT'),
(698, 1, 'SUBMIT', 207, 'LOG', 244, 'STUDENT', '2026-04-20 12:42:57', 'Submitted log 207 for faculty review'),
(699, 1, 'CREATE', 208, 'LOG', 244, 'STUDENT', '2026-04-20 13:22:47', 'Created log (ID 208); status set to DRAFT'),
(700, 1, 'SUBMIT', 208, 'LOG', 244, 'STUDENT', '2026-04-20 13:22:47', 'Submitted log 208 for faculty review'),
(701, 1, 'CREATE', 209, 'LOG', 244, 'STUDENT', '2026-04-21 07:35:40', 'Created log (ID 209); status set to DRAFT'),
(702, 1, 'SUBMIT', 209, 'LOG', 244, 'STUDENT', '2026-04-21 07:35:40', 'Submitted log 209 for faculty review'),
(703, 1, 'DELETE_DRAFT', 209, 'LOG', 244, 'STUDENT', '2026-04-21 07:35:46', 'Deleted draft log 209'),
(704, 1, 'CREATE', 210, 'LOG', 244, 'STUDENT', '2026-04-27 05:55:09', 'Created log (ID 210); status set to DRAFT'),
(705, 1, 'SUBMIT', 210, 'LOG', 244, 'STUDENT', '2026-04-27 05:55:09', 'Submitted log 210 for faculty review'),
(706, 1, 'CREATE', 211, 'LOG', 244, 'STUDENT', '2026-04-27 05:55:38', 'Created log (ID 211); status set to DRAFT'),
(707, 1, 'SUBMIT', 211, 'LOG', 244, 'STUDENT', '2026-04-27 05:55:38', 'Submitted log 211 for faculty review'),
(708, 1, 'CREATE', 212, 'LOG', 244, 'STUDENT', '2026-04-27 05:59:51', 'Created log (ID 212); status set to DRAFT'),
(709, 1, 'SUBMIT', 212, 'LOG', 244, 'STUDENT', '2026-04-27 05:59:51', 'Submitted log 212 for faculty review'),
(710, 1, 'CREATE', 213, 'LOG', 244, 'STUDENT', '2026-04-27 06:03:55', 'Created log (ID 213); status set to DRAFT'),
(711, 1, 'SUBMIT', 213, 'LOG', 244, 'STUDENT', '2026-04-27 06:03:55', 'Submitted log 213 for faculty review'),
(712, 1, 'CREATE', 214, 'LOG', 244, 'STUDENT', '2026-04-27 06:04:24', 'Created log (ID 214); status set to DRAFT'),
(713, 1, 'SUBMIT', 214, 'LOG', 244, 'STUDENT', '2026-04-27 06:04:24', 'Submitted log 214 for faculty review'),
(714, 1, 'CREATE', 215, 'LOG', 244, 'STUDENT', '2026-04-27 06:05:43', 'Created log (ID 215); status set to DRAFT'),
(715, 1, 'SUBMIT', 215, 'LOG', 244, 'STUDENT', '2026-04-27 06:05:43', 'Submitted log 215 for faculty review'),
(716, 1, 'CREATE', 216, 'LOG', 244, 'STUDENT', '2026-04-27 06:06:30', 'Created log (ID 216); status set to DRAFT'),
(717, 1, 'SUBMIT', 216, 'LOG', 244, 'STUDENT', '2026-04-27 06:06:30', 'Submitted log 216 for faculty review'),
(718, 1, 'CREATE', 217, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:18', 'Created log (ID 217); status set to DRAFT'),
(719, 1, 'SUBMIT', 217, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:18', 'Submitted log 217 for faculty review'),
(720, 1, 'CREATE', 218, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:39', 'Created log (ID 218); status set to DRAFT'),
(721, 1, 'SUBMIT', 218, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:39', 'Submitted log 218 for faculty review'),
(722, 1, 'CREATE', 219, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:49', 'Created log (ID 219); status set to DRAFT'),
(723, 1, 'SUBMIT', 219, 'LOG', 244, 'STUDENT', '2026-04-27 06:07:49', 'Submitted log 219 for faculty review'),
(724, 1, 'CREATE', 220, 'LOG', 244, 'STUDENT', '2026-04-27 06:08:01', 'Created log (ID 220); status set to DRAFT'),
(725, 1, 'SUBMIT', 220, 'LOG', 244, 'STUDENT', '2026-04-27 06:08:01', 'Submitted log 220 for faculty review'),
(726, 1, 'CREATE', 221, 'LOG', 244, 'STUDENT', '2026-04-27 06:08:06', 'Created log (ID 221); status set to DRAFT'),
(727, 1, 'SUBMIT', 221, 'LOG', 244, 'STUDENT', '2026-04-27 06:08:06', 'Submitted log 221 for faculty review'),
(728, 1, 'CREATE', 222, 'LOG', 244, 'STUDENT', '2026-04-27 06:12:29', 'Created log (ID 222); status set to DRAFT'),
(729, 1, 'SUBMIT', 222, 'LOG', 244, 'STUDENT', '2026-04-27 06:12:30', 'Submitted log 222 for faculty review'),
(730, 1, 'CREATE', 223, 'LOG', 244, 'STUDENT', '2026-04-27 06:16:35', 'Created log (ID 223); status set to DRAFT'),
(731, 1, 'SUBMIT', 223, 'LOG', 244, 'STUDENT', '2026-04-27 06:16:35', 'Submitted log 223 for faculty review'),
(732, 1, 'CREATE', 224, 'LOG', 244, 'STUDENT', '2026-04-27 06:16:49', 'Created log (ID 224); status set to DRAFT'),
(733, 1, 'SUBMIT', 224, 'LOG', 244, 'STUDENT', '2026-04-27 06:16:49', 'Submitted log 224 for faculty review'),
(734, 1, 'CREATE', 225, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:00', 'Created log (ID 225); status set to DRAFT'),
(735, 1, 'SUBMIT', 225, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:00', 'Submitted log 225 for faculty review'),
(736, 1, 'CREATE', 226, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:12', 'Created log (ID 226); status set to DRAFT'),
(737, 1, 'SUBMIT', 226, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:12', 'Submitted log 226 for faculty review'),
(738, 1, 'CREATE', 227, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:26', 'Created log (ID 227); status set to DRAFT'),
(739, 1, 'SUBMIT', 227, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:26', 'Submitted log 227 for faculty review'),
(740, 1, 'CREATE', 228, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:41', 'Created log (ID 228); status set to DRAFT'),
(741, 1, 'SUBMIT', 228, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:41', 'Submitted log 228 for faculty review'),
(742, 1, 'CREATE', 229, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:55', 'Created log (ID 229); status set to DRAFT'),
(743, 1, 'SUBMIT', 229, 'LOG', 244, 'STUDENT', '2026-04-27 06:17:55', 'Submitted log 229 for faculty review'),
(744, 1, 'CREATE', 230, 'LOG', 244, 'STUDENT', '2026-04-27 06:18:45', 'Created log (ID 230); status set to DRAFT'),
(745, 1, 'SUBMIT', 230, 'LOG', 244, 'STUDENT', '2026-04-27 06:18:45', 'Submitted log 230 for faculty review'),
(746, 1, 'CREATE', 231, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:18', 'Created log (ID 231); status set to DRAFT'),
(747, 1, 'SUBMIT', 231, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:18', 'Submitted log 231 for faculty review'),
(748, 1, 'CREATE', 232, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:37', 'Created log (ID 232); status set to DRAFT'),
(749, 1, 'SUBMIT', 232, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:37', 'Submitted log 232 for faculty review'),
(750, 1, 'CREATE', 233, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:52', 'Created log (ID 233); status set to DRAFT'),
(751, 1, 'SUBMIT', 233, 'LOG', 244, 'STUDENT', '2026-04-27 06:22:52', 'Submitted log 233 for faculty review'),
(752, 1, 'CREATE', 234, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:13', 'Created log (ID 234); status set to DRAFT'),
(753, 1, 'SUBMIT', 234, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:13', 'Submitted log 234 for faculty review'),
(754, 1, 'CREATE', 235, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:25', 'Created log (ID 235); status set to DRAFT'),
(755, 1, 'SUBMIT', 235, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:26', 'Submitted log 235 for faculty review'),
(756, 1, 'CREATE', 236, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:43', 'Created log (ID 236); status set to DRAFT'),
(757, 1, 'SUBMIT', 236, 'LOG', 244, 'STUDENT', '2026-04-27 06:47:43', 'Submitted log 236 for faculty review'),
(758, 1, 'CREATE', 237, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:06', 'Created log (ID 237); status set to DRAFT'),
(759, 1, 'SUBMIT', 237, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:06', 'Submitted log 237 for faculty review'),
(760, 1, 'CREATE', 238, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:35', 'Created log (ID 238); status set to DRAFT'),
(761, 1, 'SUBMIT', 238, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:35', 'Submitted log 238 for faculty review'),
(762, 1, 'CREATE', 239, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:43', 'Created log (ID 239); status set to DRAFT'),
(763, 1, 'SUBMIT', 239, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:43', 'Submitted log 239 for faculty review'),
(764, 1, 'DELETE_DRAFT', 236, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:48', 'Deleted draft log 236'),
(765, 1, 'DELETE_DRAFT', 237, 'LOG', 244, 'STUDENT', '2026-04-27 06:50:50', 'Deleted draft log 237'),
(766, 1, 'CREATE', 240, 'LOG', 244, 'STUDENT', '2026-04-27 06:53:49', 'Created log (ID 240); status set to DRAFT'),
(767, 1, 'SUBMIT', 240, 'LOG', 244, 'STUDENT', '2026-04-27 06:53:49', 'Submitted log 240 for faculty review'),
(768, 1, 'CREATE', 241, 'LOG', 244, 'STUDENT', '2026-04-27 06:55:37', 'Created log (ID 241); status set to DRAFT'),
(769, 1, 'SUBMIT', 241, 'LOG', 244, 'STUDENT', '2026-04-27 06:55:37', 'Submitted log 241 for faculty review'),
(770, 1, 'CREATE', 242, 'LOG', 244, 'STUDENT', '2026-04-27 06:59:11', 'Created log (ID 242); status set to DRAFT'),
(771, 1, 'SUBMIT', 242, 'LOG', 244, 'STUDENT', '2026-04-27 06:59:11', 'Submitted log 242 for faculty review'),
(772, 1, 'CREATE', 243, 'LOG', 244, 'STUDENT', '2026-04-27 06:59:22', 'Created log (ID 243); status set to DRAFT'),
(773, 1, 'SUBMIT', 243, 'LOG', 244, 'STUDENT', '2026-04-27 06:59:22', 'Submitted log 243 for faculty review'),
(774, 1, 'CREATE', 244, 'LOG', 244, 'STUDENT', '2026-04-27 07:05:25', 'Created log (ID 244); status set to DRAFT'),
(775, 1, 'SUBMIT', 244, 'LOG', 244, 'STUDENT', '2026-04-27 07:05:25', 'Submitted log 244 for faculty review'),
(776, 1, 'CREATE', 245, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:09', 'Created log (ID 245); status set to DRAFT'),
(777, 1, 'SUBMIT', 245, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:09', 'Submitted log 245 for faculty review'),
(778, 1, 'CREATE', 246, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:16', 'Created log (ID 246); status set to DRAFT'),
(779, 1, 'SUBMIT', 246, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:16', 'Submitted log 246 for faculty review'),
(780, 1, 'DELETE_DRAFT', 246, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:20', 'Deleted draft log 246'),
(781, 1, 'DELETE_DRAFT', 245, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:22', 'Deleted draft log 245'),
(782, 1, 'CREATE', 247, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:31', 'Created log (ID 247); status set to DRAFT'),
(783, 1, 'SUBMIT', 247, 'LOG', 244, 'STUDENT', '2026-05-02 03:10:31', 'Submitted log 247 for faculty review'),
(784, 1, 'CREATE', 248, 'LOG', 244, 'STUDENT', '2026-05-02 03:18:05', 'Created log (ID 248); status set to DRAFT'),
(785, 1, 'SUBMIT', 248, 'LOG', 244, 'STUDENT', '2026-05-02 03:18:05', 'Submitted log 248 for faculty review'),
(786, 1, 'CREATE', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:22:09', 'Created log (ID 249); status set to DRAFT'),
(787, 1, 'SUBMIT', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:22:09', 'Submitted log 249 for faculty review'),
(788, 1, 'UPDATE', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:27:04', 'Updated log 249; status reset to DRAFT'),
(789, 1, 'SUBMIT', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:27:04', 'Submitted log 249 for faculty review'),
(790, 1, 'UPDATE', 248, 'LOG', 244, 'STUDENT', '2026-05-02 03:31:28', 'Updated log 248; status reset to DRAFT'),
(791, 1, 'SUBMIT', 248, 'LOG', 244, 'STUDENT', '2026-05-02 03:31:28', 'Submitted log 248 for faculty review'),
(792, 1, 'UPDATE', 247, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:06', 'Updated log 247; status reset to DRAFT'),
(793, 1, 'SUBMIT', 247, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:06', 'Submitted log 247 for faculty review'),
(794, 1, 'UPDATE', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:21', 'Updated log 224; status reset to DRAFT'),
(795, 1, 'SUBMIT', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:21', 'Submitted log 224 for faculty review'),
(796, 1, 'UPDATE', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:38', 'Updated log 224; status reset to DRAFT'),
(797, 1, 'SUBMIT', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:34:38', 'Submitted log 224 for faculty review'),
(798, 1, 'CREATE', 250, 'LOG', 244, 'STUDENT', '2026-05-02 03:35:08', 'Created log (ID 250); status set to DRAFT'),
(799, 1, 'SUBMIT', 250, 'LOG', 244, 'STUDENT', '2026-05-02 03:35:08', 'Submitted log 250 for faculty review'),
(800, 1, 'UPDATE', 250, 'LOG', 244, 'STUDENT', '2026-05-02 03:35:16', 'Updated log 250; status reset to DRAFT'),
(801, 1, 'SUBMIT', 250, 'LOG', 244, 'STUDENT', '2026-05-02 03:35:17', 'Submitted log 250 for faculty review'),
(802, 1, 'UPDATE', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:37:16', 'Updated log 249; status reset to DRAFT'),
(803, 1, 'SUBMIT', 249, 'LOG', 244, 'STUDENT', '2026-05-02 03:37:16', 'Submitted log 249 for faculty review'),
(804, 1, 'UPDATE', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:37:38', 'Updated log 224; status reset to DRAFT'),
(805, 1, 'SUBMIT', 224, 'LOG', 244, 'STUDENT', '2026-05-02 03:37:38', 'Submitted log 224 for faculty review'),
(806, 1, 'CREATE', 251, 'LOG', 244, 'STUDENT', '2026-05-02 03:39:20', 'Created log (ID 251); status set to DRAFT'),
(807, 1, 'SUBMIT', 251, 'LOG', 244, 'STUDENT', '2026-05-02 03:39:20', 'Submitted log 251 for faculty review'),
(808, 1, 'CREATE', 252, 'LOG', 244, 'STUDENT', '2026-05-02 03:43:39', 'Created log (ID 252); status set to DRAFT'),
(809, 1, 'SUBMIT', 252, 'LOG', 244, 'STUDENT', '2026-05-02 03:43:40', 'Submitted log 252 for faculty review'),
(810, 1, 'CREATE', 253, 'LOG', 244, 'STUDENT', '2026-05-02 03:52:45', 'Created log (ID 253); status set to DRAFT'),
(811, 1, 'SUBMIT', 253, 'LOG', 244, 'STUDENT', '2026-05-02 03:52:45', 'Submitted log 253 for faculty review'),
(812, 1, 'CREATE', 254, 'LOG', 244, 'STUDENT', '2026-05-02 04:00:08', 'Created log (ID 254); status set to DRAFT'),
(813, 1, 'SUBMIT', 254, 'LOG', 244, 'STUDENT', '2026-05-02 04:00:08', 'Submitted log 254 for faculty review'),
(814, 1, 'UPDATE', 254, 'LOG', 244, 'STUDENT', '2026-05-02 04:00:19', 'Updated log 254; status reset to DRAFT'),
(815, 1, 'SUBMIT', 254, 'LOG', 244, 'STUDENT', '2026-05-02 04:00:19', 'Submitted log 254 for faculty review'),
(816, 1, 'CREATE', 255, 'LOG', 244, 'STUDENT', '2026-05-02 04:14:00', 'Created log (ID 255); status set to DRAFT'),
(817, 1, 'SUBMIT', 255, 'LOG', 244, 'STUDENT', '2026-05-02 04:14:00', 'Submitted log 255 for faculty review'),
(818, 1, 'UPDATE', 255, 'LOG', 244, 'STUDENT', '2026-05-02 04:14:31', 'Updated log 255; status reset to DRAFT'),
(819, 1, 'SUBMIT', 255, 'LOG', 244, 'STUDENT', '2026-05-02 04:14:31', 'Submitted log 255 for faculty review'),
(820, 1, 'CREATE', 256, 'LOG', 244, 'STUDENT', '2026-05-02 04:18:25', 'Created log (ID 256); status set to DRAFT'),
(821, 1, 'SUBMIT', 256, 'LOG', 244, 'STUDENT', '2026-05-02 04:18:25', 'Submitted log 256 for faculty review'),
(822, 1, 'UPDATE', 256, 'LOG', 244, 'STUDENT', '2026-05-02 04:18:38', 'Updated log 256; status reset to DRAFT'),
(823, 1, 'SUBMIT', 256, 'LOG', 244, 'STUDENT', '2026-05-02 04:18:38', 'Submitted log 256 for faculty review'),
(824, 1, 'CREATE', 257, 'LOG', 244, 'STUDENT', '2026-05-02 04:32:12', 'Created log (ID 257); status set to DRAFT'),
(825, 1, 'SUBMIT', 257, 'LOG', 244, 'STUDENT', '2026-05-02 04:32:12', 'Submitted log 257 for faculty review'),
(826, 1, 'CREATE', 258, 'LOG', 244, 'STUDENT', '2026-05-02 04:32:44', 'Created log (ID 258); status set to DRAFT'),
(827, 1, 'SUBMIT', 258, 'LOG', 244, 'STUDENT', '2026-05-02 04:32:44', 'Submitted log 258 for faculty review'),
(828, 1, 'UPDATE', 258, 'LOG', 244, 'STUDENT', '2026-05-02 04:35:13', 'Updated log 258; status reset to DRAFT'),
(829, 1, 'SUBMIT', 258, 'LOG', 244, 'STUDENT', '2026-05-02 04:35:13', 'Submitted log 258 for faculty review'),
(830, 1, 'CREATE', 259, 'LOG', 244, 'STUDENT', '2026-05-02 07:12:12', 'Created log (ID 259); status set to DRAFT'),
(831, 1, 'SUBMIT', 259, 'LOG', 244, 'STUDENT', '2026-05-02 07:12:12', 'Submitted log 259 for faculty review'),
(832, 1, 'UPDATE_ORG', 1, 'ORGANIZATION', 5, 'ADMIN', '2026-05-02 07:14:29', 'Updated college profile: Shri Guru Ram Rai Institute of Medical & Health Sciences abcd'),
(833, 1, 'CREATE', 260, 'LOG', 244, 'STUDENT', '2026-05-02 07:22:57', 'Created log (ID 260); status set to DRAFT'),
(834, 1, 'SUBMIT', 260, 'LOG', 244, 'STUDENT', '2026-05-02 07:22:57', 'Submitted log 260 for faculty review'),
(835, 1, 'CREATE', 261, 'LOG', 244, 'STUDENT', '2026-05-02 07:23:33', 'Created log (ID 261); status set to DRAFT'),
(836, 1, 'SUBMIT', 261, 'LOG', 244, 'STUDENT', '2026-05-02 07:23:33', 'Submitted log 261 for faculty review'),
(837, 1, 'CREATE', 262, 'LOG', 244, 'STUDENT', '2026-05-02 07:27:27', 'Created log (ID 262); status set to DRAFT'),
(838, 1, 'SUBMIT', 262, 'LOG', 244, 'STUDENT', '2026-05-02 07:27:27', 'Submitted log 262 for faculty review'),
(839, 1, 'CREATE', 263, 'LOG', 244, 'STUDENT', '2026-05-02 07:37:57', 'Created log (ID 263); status set to DRAFT'),
(840, 1, 'SUBMIT', 263, 'LOG', 244, 'STUDENT', '2026-05-02 07:37:57', 'Submitted log 263 for faculty review'),
(841, 1, 'CREATE', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:26:00', 'Created log (ID 264); status set to DRAFT'),
(842, 1, 'SUBMIT', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:26:00', 'Submitted log 264 for faculty review'),
(843, 1, 'CREATE', 265, 'LOG', 244, 'STUDENT', '2026-05-04 10:29:57', 'Created log (ID 265); status set to DRAFT'),
(844, 1, 'SUBMIT', 265, 'LOG', 244, 'STUDENT', '2026-05-04 10:29:57', 'Submitted log 265 for faculty review'),
(845, 1, 'DELETE_DRAFT', 265, 'LOG', 244, 'STUDENT', '2026-05-04 10:30:00', 'Deleted draft log 265'),
(846, 1, 'UPDATE', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:51', 'Updated log 264; status reset to DRAFT'),
(847, 1, 'SUBMIT', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:52', 'Submitted log 264 for faculty review'),
(848, 1, 'UPDATE', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:53', 'Updated log 264; status reset to DRAFT'),
(849, 1, 'SUBMIT', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:53', 'Submitted log 264 for faculty review'),
(850, 1, 'UPDATE', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:59', 'Updated log 264; status reset to DRAFT'),
(851, 1, 'SUBMIT', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:50:59', 'Submitted log 264 for faculty review'),
(852, 1, 'DELETE_DRAFT', 264, 'LOG', 244, 'STUDENT', '2026-05-04 10:58:01', 'Deleted draft log 264'),
(853, 1, 'CREATE', 266, 'LOG', 244, 'STUDENT', '2026-05-04 11:06:16', 'Created log (ID 266); status set to DRAFT'),
(854, 1, 'SUBMIT', 266, 'LOG', 244, 'STUDENT', '2026-05-04 11:06:16', 'Submitted log 266 for faculty review'),
(855, 1, 'CREATE', 267, 'LOG', 244, 'STUDENT', '2026-05-04 11:10:01', 'Created log (ID 267); status set to DRAFT'),
(856, 1, 'SUBMIT', 267, 'LOG', 244, 'STUDENT', '2026-05-04 11:10:01', 'Submitted log 267 for faculty review'),
(857, 1, 'CREATE', 268, 'LOG', 244, 'STUDENT', '2026-05-04 11:54:20', 'Created log (ID 268); status set to DRAFT'),
(858, 1, 'SUBMIT', 268, 'LOG', 244, 'STUDENT', '2026-05-04 11:54:20', 'Submitted log 268 for faculty review'),
(859, 1, 'DELETE_DRAFT', 268, 'LOG', 244, 'STUDENT', '2026-05-04 12:10:20', 'Deleted draft log 268'),
(860, 1, 'CREATE', 269, 'LOG', 244, 'STUDENT', '2026-05-05 09:12:33', 'Created log (ID 269); status set to DRAFT'),
(861, 1, 'CREATE', 270, 'LOG', 244, 'STUDENT', '2026-05-05 09:18:00', 'Created log (ID 270); status set to DRAFT'),
(862, 1, 'CREATE', 271, 'LOG', 244, 'STUDENT', '2026-05-05 09:18:49', 'Created log (ID 271); status set to DRAFT'),
(863, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-05 09:21:36', 'Created Lecture log (ID L_1); status set to DRAFT'),
(864, 1, 'CREATE', 2, 'LOG', 244, 'STUDENT', '2026-05-05 09:21:52', 'Created Lecture log (ID L_2); status set to DRAFT'),
(865, 1, 'CREATE', 3, 'LOG', 244, 'STUDENT', '2026-05-05 09:31:24', 'Created Lecture log (ID L_3); status set to PENDING_FACULTY'),
(866, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-05 09:59:50', 'Created Guest Lecture log (ID GL_1); status set to PENDING_FACULTY'),
(867, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-05 10:13:55', 'Created Teaching Activity log (ID TA_1); status set to PENDING_FACULTY'),
(868, 1, 'CREATE', 2, 'LOG', 244, 'STUDENT', '2026-05-05 10:14:02', 'Created Teaching Activity log (ID TA_2); status set to PENDING_FACULTY'),
(869, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-05 10:20:16', 'Created CME log (ID CME_1); status set to PENDING_FACULTY'),
(870, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-05 10:51:01', 'Created Group Discussion log (ID GD_1)'),
(871, 1, 'CREATE', 2, 'LOG', 244, 'STUDENT', '2026-05-05 11:01:20', 'Created Group Discussion log (ID GD_2)'),
(872, 1, 'CREATE', 3, 'LOG', 244, 'STUDENT', '2026-05-05 11:09:20', 'Created Group Discussion log (ID GD_3)'),
(873, 1, 'CREATE', 4, 'LOG', 244, 'STUDENT', '2026-05-05 11:12:15', 'Created Group Discussion log (ID GD_4)'),
(874, 1, 'CREATE', 5, 'LOG', 244, 'STUDENT', '2026-05-05 11:17:16', 'Created Group Discussion log (ID GD_5)'),
(875, 1, 'CREATE', 1, 'LOG', 244, 'STUDENT', '2026-05-06 08:05:41', 'Created Rotation Posting log (ID ROT_1); status set to PENDING_FACULTY'),
(876, 1, 'CREATE', 2, 'LOG', 244, 'STUDENT', '2026-05-06 08:13:42', 'Created Rotation Posting log (ID ROT_2); status set to PENDING_FACULTY'),
(877, 1, 'CREATE', 4, 'LOG', 244, 'STUDENT', '2026-05-07 09:27:04', 'Created Lecture log (ID L_4); status set to PENDING_FACULTY'),
(878, 1, 'CREATE', 5, 'LOG', 277, 'STUDENT', '2026-05-08 10:33:55', 'Created Lecture log (ID L_5); status set to PENDING_FACULTY'),
(879, 1, 'CREATE', 6, 'LOG', 277, 'STUDENT', '2026-05-09 07:51:03', 'Created Lecture log (ID L_6); status set to PENDING_FACULTY'),
(880, 1, 'CREATE', 2, 'LOG', 277, 'STUDENT', '2026-05-09 10:02:59', 'Created Guest Lecture log (ID GL_2); status set to PENDING_FACULTY'),
(881, 1, 'CREATE', 3, 'LOG', 277, 'STUDENT', '2026-05-09 10:24:47', 'Created Teaching Activity log (ID TA_3); status set to PENDING_FACULTY'),
(882, 1, 'CREATE', 7, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:20', 'Created Lecture log (ID L_7); status set to PENDING_FACULTY'),
(883, 1, 'CREATE', 8, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:24', 'Created Lecture log (ID L_8); status set to PENDING_FACULTY'),
(884, 1, 'CREATE', 9, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:26', 'Created Lecture log (ID L_9); status set to PENDING_FACULTY'),
(885, 1, 'CREATE', 10, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:29', 'Created Lecture log (ID L_10); status set to PENDING_FACULTY'),
(886, 1, 'CREATE', 11, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:32', 'Created Lecture log (ID L_11); status set to PENDING_FACULTY'),
(887, 1, 'CREATE', 12, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:34', 'Created Lecture log (ID L_12); status set to PENDING_FACULTY'),
(888, 1, 'CREATE', 13, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:37', 'Created Lecture log (ID L_13); status set to PENDING_FACULTY'),
(889, 1, 'CREATE', 14, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:40', 'Created Lecture log (ID L_14); status set to PENDING_FACULTY'),
(890, 1, 'CREATE', 15, 'LOG', 277, 'STUDENT', '2026-05-12 06:05:45', 'Created Lecture log (ID L_15); status set to PENDING_FACULTY'),
(891, 1, 'CREATE', 16, 'LOG', 277, 'STUDENT', '2026-05-12 06:58:25', 'Created Lecture log (ID L_16); status set to PENDING_FACULTY'),
(892, 1, 'CREATE', 1, 'LOG', 277, 'STUDENT', '2026-05-13 10:48:30', 'Created AETCOM log (ID AE_1); status set to PENDING_FACULTY'),
(893, 1, 'CREATE', 17, 'LOG', 277, 'STUDENT', '2026-05-14 11:42:14', 'Created Lecture log (ID L_17); status set to PENDING_FACULTY'),
(894, 1, 'CREATE', 18, 'LOG', 277, 'STUDENT', '2026-05-14 11:42:30', 'Created Lecture log (ID L_18); status set to PENDING_FACULTY'),
(895, 1, 'CREATE', 19, 'LOG', 277, 'STUDENT', '2026-05-14 12:25:54', 'Created Lecture log (ID L_19); status set to APPROVED'),
(896, 1, 'CREATE', 20, 'LOG', 277, 'STUDENT', '2026-05-14 12:27:05', 'Created Lecture log (ID L_20); status set to PENDING_FACULTY'),
(897, 1, 'CREATE', 21, 'LOG', 277, 'STUDENT', '2026-05-14 12:34:43', 'Created Lecture log (ID L_21); status set to PENDING_FACULTY'),
(898, 1, 'CREATE', 22, 'LOG', 277, 'STUDENT', '2026-05-15 11:55:53', 'Created Lecture log (ID L_22); status set to APPROVED'),
(899, 1, 'CREATE', 23, 'LOG', 277, 'STUDENT', '2026-05-15 11:55:57', 'Created Lecture log (ID L_23); status set to APPROVED'),
(900, 1, 'CREATE', 24, 'LOG', 277, 'STUDENT', '2026-05-15 11:56:09', 'Created Lecture log (ID L_24); status set to APPROVED'),
(901, 1, 'CREATE', 2, 'LOG', 277, 'STUDENT', '2026-05-15 11:57:43', 'Created AETCOM log (ID AE_2); status set to PENDING_FACULTY'),
(902, 1, 'CREATE', 25, 'LOG', 277, 'STUDENT', '2026-05-16 04:15:41', 'Created Lecture log (ID L_25); status set to APPROVED'),
(903, 1, 'CREATE', 26, 'LOG', 277, 'STUDENT', '2026-05-16 04:19:24', 'Created Lecture log (ID L_26); status set to APPROVED'),
(904, 1, 'CREATE', 27, 'LOG', 277, 'STUDENT', '2026-05-16 04:19:30', 'Created Lecture log (ID L_27); status set to APPROVED'),
(905, 1, 'CREATE', 28, 'LOG', 304, 'STUDENT', '2026-05-18 06:55:15', 'Created Lecture log (ID L_28); status set to APPROVED'),
(906, 1, 'CREATE', 29, 'LOG', 304, 'STUDENT', '2026-05-18 06:57:32', 'Created Lecture log (ID L_29); status set to APPROVED'),
(907, 1, 'CREATE', 30, 'LOG', 304, 'STUDENT', '2026-05-19 03:22:08', 'Created Lecture log (ID L_30); status set to APPROVED'),
(908, 1, 'CREATE', 3, 'LOG', 304, 'STUDENT', '2026-05-19 04:28:25', 'Created Guest Lecture log (ID GL_3); status set to PENDING_FACULTY'),
(909, 1, 'CREATE', 4, 'LOG', 304, 'STUDENT', '2026-05-19 04:29:54', 'Created Teaching Activity log (ID TA_4); status set to PENDING_FACULTY'),
(910, 1, 'CREATE', 2, 'LOG', 304, 'STUDENT', '2026-05-19 04:32:23', 'Created CME log (ID CME_2); status set to PENDING_FACULTY'),
(911, 1, 'CREATE', 31, 'LOG', 304, 'STUDENT', '2026-05-19 04:45:26', 'Created Lecture log (ID L_31); status set to APPROVED'),
(912, 1, 'CREATE', 5, 'LOG', 304, 'STUDENT', '2026-05-19 04:51:14', 'Created Teaching Activity log (ID TA_5); status set to PENDING_FACULTY'),
(913, 1, 'CREATE', 6, 'LOG', 304, 'STUDENT', '2026-05-19 04:51:39', 'Created Teaching Activity log (ID TA_6); status set to PENDING_FACULTY'),
(914, 1, 'CREATE', 7, 'LOG', 304, 'STUDENT', '2026-05-19 05:04:40', 'Created Teaching Activity log (ID TA_7); status set to PENDING_FACULTY'),
(915, 1, 'CREATE', 3, 'LOG', 277, 'STUDENT', '2026-05-21 03:37:46', 'Created CME log (ID CME_3); status set to PENDING_FACULTY'),
(916, 1, 'CREATE', 3, 'LOG', 304, 'STUDENT', '2026-05-21 06:47:17', 'Created AETCOM log (ID AE_3); status set to PENDING_FACULTY'),
(917, 1, 'CREATE', 4, 'LOG', 277, 'STUDENT', '2026-06-03 05:52:34', 'Created AETCOM log (ID AE_4); status set to PENDING_FACULTY');

-- --------------------------------------------------------

--
-- Table structure for table `batches`
--

CREATE TABLE `batches` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `batches`
--

INSERT INTO `batches` (`id`, `name`, `status`, `created_at`) VALUES
(1, '2023', 'ACTIVE', '2026-03-28 05:56:09'),
(2, '2024', 'ACTIVE', '2026-03-28 05:56:09'),
(3, '2025', 'ACTIVE', '2026-03-28 05:56:09'),
(4, '2026', 'ACTIVE', '2026-03-28 05:56:09'),
(5, '2028', 'ACTIVE', '2026-04-16 08:22:02'),
(7, '2027', 'ACTIVE', '2026-05-02 04:56:28');

-- --------------------------------------------------------

--
-- Table structure for table `bcbr_logs`
--

CREATE TABLE `bcbr_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `bcbr_logs`
--

INSERT INTO `bcbr_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(4, 277, 500, '2026-05-09', '15:57:00', 'BCBR1', '/uploads/BCBR_Amit_Ingole_277_1778322466699.jpeg', 'APPROVED', 'done', '2026-05-09 15:58:47', '2026-05-09 10:27:46', '2026-05-09 10:28:47'),
(5, 304, 500, '2026-05-19', '10:59:00', 'ergg', '/uploads/BCBR_manish_304_1779169248062.jpeg', 'PENDING_FACULTY', NULL, NULL, '2026-05-19 05:40:48', '2026-05-19 05:40:48'),
(6, 277, 500, '2026-05-27', '10:27:00', 'abcd', '/uploads/BCBR_Amit_Ingole_277_1779857869632.pdf', 'PENDING_FACULTY', NULL, NULL, '2026-05-27 04:57:49', '2026-05-27 04:57:49');

-- --------------------------------------------------------

--
-- Table structure for table `case_presentation_logs`
--

CREATE TABLE `case_presentation_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `patient_id` varchar(100) NOT NULL,
  `diagnosis` varchar(500) NOT NULL,
  `presented_attended` enum('Presented','Attended') NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `case_presentation_logs`
--

INSERT INTO `case_presentation_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `patient_id`, `diagnosis`, `presented_attended`, `certificate_path`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(2, 277, 497, '2026-05-09', '14:27:00', 'p1', 'Any', 'Attended', NULL, 275, 'APPROVED', 'not proper', '2026-05-09 15:26:48', '2026-05-09 09:01:52', '2026-05-09 09:56:48'),
(3, 277, 497, '2026-05-13', '18:55:00', 'p2', 'Any1', 'Presented', NULL, 275, 'PENDING_FACULTY', NULL, NULL, '2026-05-13 13:25:52', '2026-05-13 13:25:52'),
(4, 277, 497, '2026-05-13', '18:56:00', 'P3', 'Any2', 'Presented', NULL, 275, 'REJECTED', 'reject', NULL, '2026-05-13 13:27:18', '2026-05-13 13:28:41'),
(6, 304, 497, '2026-05-19', '10:16:00', 'P1', 'Dh', 'Attended', NULL, 271, 'APPROVED', 'donethj65hojnoynhon6oynhio6ohnoi6yoiho6hoj', '2026-05-19 11:07:20', '2026-05-19 04:46:36', '2026-05-19 05:37:20');

-- --------------------------------------------------------

--
-- Table structure for table `clinical_activity_logs`
--

CREATE TABLE `clinical_activity_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `patient_name` varchar(255) NOT NULL,
  `patient_age_gender` varchar(100) DEFAULT NULL,
  `procedure_investigation` text DEFAULT NULL,
  `role` enum('Observed','Assisted','Performed') NOT NULL,
  `remarks` text DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `clinical_activity_logs`
--

INSERT INTO `clinical_activity_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `patient_name`, `patient_age_gender`, `procedure_investigation`, `role`, `remarks`, `moderator_id`, `status`, `created_at`, `updated_at`, `faculty_remarks`, `approval_date`) VALUES
(3, 277, 708, 6, '2026-05-09', 'mukesh', '', 'P', 'Observed', NULL, 275, 'APPROVED', '2026-05-09 11:08:59', '2026-05-09 11:31:27', NULL, NULL),
(7, 277, 708, 6, '2026-05-11', 'gegerg', '', 'egegeg', 'Assisted', NULL, NULL, 'PENDING_FACULTY', '2026-05-11 13:22:37', '2026-05-12 05:43:53', NULL, NULL),
(9, 304, 708, 6, '2026-05-21', 'p1', '', 'procedure', 'Assisted', NULL, 273, 'PENDING_FACULTY', '2026-05-21 05:18:55', '2026-05-21 05:18:55', NULL, NULL),
(10, 304, 708, 6, '2026-05-21', 'Ayush', NULL, 'Done', 'Assisted', NULL, 275, 'PENDING_FACULTY', '2026-05-21 05:28:34', '2026-05-21 05:28:34', NULL, NULL),
(11, 277, 708, 6, '2026-06-25', 'sgsdgh', '', 'dhdh', 'Observed', NULL, 272, 'PENDING_FACULTY', '2026-06-05 03:48:41', '2026-06-05 03:48:41', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `cme_logs`
--

CREATE TABLE `cme_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cme_logs`
--

INSERT INTO `cme_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(2, 304, 501, '2026-05-19', '10:02:00', 'CME1', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:32:23', '2026-05-19 04:32:23'),
(3, 277, 501, '2026-05-21', '09:07:00', 'cme1', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-21 03:37:46', '2026-05-21 03:37:46');

-- --------------------------------------------------------

--
-- Table structure for table `competencies`
--

CREATE TABLE `competencies` (
  `id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `competency_name` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `curricular_achievements`
--

CREATE TABLE `curricular_achievements` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) NOT NULL,
  `section_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `forum` varchar(255) NOT NULL,
  `topic` varchar(500) NOT NULL,
  `type` varchar(100) NOT NULL,
  `evidence` varchar(255) DEFAULT NULL,
  `faculty_remark` text DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `curricular_achievements`
--

INSERT INTO `curricular_achievements` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `forum`, `topic`, `type`, `evidence`, `faculty_remark`, `status`, `created_at`) VALUES
(4, 277, 28, 13, '2026-05-09', 'A1', 't1', 'Paper Presentation', 'ACH_Amit_Ingole_1778329510427.jpg', 'done', 'APPROVED', '2026-05-09 12:25:10'),
(5, 277, 28, 13, '2026-06-03', 'rfjrfj', 'dfjhrdjh', 'Publication', 'ACH_Amit_Ingole_1780471951993.pdf', NULL, 'PENDING_FACULTY', '2026-06-03 07:32:31');

-- --------------------------------------------------------

--
-- Table structure for table `departmental_meeting_logs`
--

CREATE TABLE `departmental_meeting_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `meeting_type` varchar(255) DEFAULT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `topic` text DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('DRAFT','PENDING_FACULTY','APPROVED','REJECTED') DEFAULT 'DRAFT',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `departmental_meeting_logs`
--

INSERT INTO `departmental_meeting_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `meeting_type`, `certificate_path`, `topic`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`) VALUES
(2, 277, 503, '2026-05-09', '16:11:00', 'Interdepartmental Meeting', NULL, 'Medical PG student ', 275, 'APPROVED', 'done', '2026-05-09 16:24:47', '2026-05-09 10:46:33'),
(3, 304, 503, '2026-05-19', '10:36:00', 'Counseling Meeting', NULL, 'D1', 271, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 05:06:56');

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(20) DEFAULT NULL,
  `hod_id` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `organization_id`, `name`, `code`, `hod_id`, `description`, `created_at`, `updated_at`, `status`) VALUES
(6, 1, 'Anatomy', 'AN', 271, '', '2026-03-24 22:38:46', NULL, 'ACTIVE'),
(10, 1, 'Cardiology', 'CR', NULL, '', '2026-03-24 22:39:27', NULL, 'ACTIVE'),
(11, 1, 'Biochemistry', 'BI', NULL, '', '2026-03-24 22:40:41', NULL, 'ACTIVE'),
(12, 1, 'Clinical Immunology & Rheumatology', 'CI', NULL, NULL, '2026-03-24 22:41:11', NULL, 'ACTIVE'),
(13, 1, 'Critical Care Medicine', 'CM', NULL, NULL, '2026-03-24 22:41:28', NULL, 'ACTIVE'),
(14, 1, 'Cardiovascular & Thoracic Surgery', 'ET', NULL, NULL, '2026-03-24 22:41:47', NULL, 'ACTIVE'),
(15, 1, 'Dermatology, Venereology & Leprosy', 'DVL', NULL, NULL, '2026-03-24 22:41:48', NULL, 'ACTIVE'),
(16, 1, 'Forensic Medicine and Toxicology Department', 'FMTD', NULL, NULL, '2026-03-24 22:42:07', NULL, 'ACTIVE'),
(17, 1, 'Medical Gastroenterology', 'MG', NULL, NULL, '2026-03-24 22:42:21', NULL, 'ACTIVE'),
(18, 1, 'Microbiology', 'MB', NULL, '', '2026-03-24 22:42:40', NULL, 'ACTIVE'),
(20, 1, 'Neurosurgery', 'NU', NULL, NULL, '2026-03-24 22:42:55', NULL, 'ACTIVE'),
(21, 1, 'Orthopaedics', 'OP', NULL, NULL, '2026-03-24 22:43:10', NULL, 'ACTIVE'),
(22, 1, 'Pathology', 'PL', NULL, NULL, '2026-03-24 22:43:34', NULL, 'ACTIVE'),
(23, 1, 'Dentistry', 'DE', NULL, '', '2026-03-24 22:43:45', NULL, 'ACTIVE'),
(24, 1, 'Pharmacology', 'PM', NULL, NULL, '2026-03-24 22:43:55', NULL, 'ACTIVE'),
(25, 1, 'Plastic Surgery', 'PS', NULL, NULL, '2026-03-24 22:44:08', NULL, 'ACTIVE'),
(26, 1, 'Radiation Oncology', 'RO', NULL, NULL, '2026-03-24 22:44:20', NULL, 'ACTIVE'),
(27, 1, 'Emergency Medicine', 'EM', NULL, NULL, '2026-03-24 22:44:31', NULL, 'ACTIVE'),
(28, 1, 'Respiratory Medicine', 'RM', NULL, NULL, '2026-03-24 22:44:36', NULL, 'ACTIVE'),
(29, 1, 'Urology', 'UL', NULL, NULL, '2026-03-24 22:44:52', NULL, 'ACTIVE'),
(30, 1, 'Gynaecology & Obstetrics', 'GO', NULL, NULL, '2026-03-24 22:45:00', NULL, 'ACTIVE'),
(31, 1, 'Surgery', 'SG', NULL, NULL, '2026-03-24 22:45:06', NULL, 'ACTIVE'),
(32, 1, 'General Medicine', 'ME', NULL, NULL, '2026-03-24 22:45:41', NULL, 'ACTIVE'),
(33, 1, 'Nephrology', 'NE', NULL, NULL, '2026-03-24 22:46:10', NULL, 'ACTIVE'),
(35, 1, 'Otorhinolaryngology (ENT)', 'OT', NULL, NULL, '2026-03-24 22:47:37', NULL, 'ACTIVE'),
(36, 1, 'Pediatrics', 'PE', NULL, NULL, '2026-03-24 22:48:05', NULL, 'ACTIVE'),
(37, 1, 'Physiology', 'PH', NULL, NULL, '2026-03-24 22:48:39', NULL, 'ACTIVE'),
(38, 1, 'Psychiatry', 'PY', NULL, NULL, '2026-03-24 22:49:12', NULL, 'ACTIVE'),
(39, 1, 'Radio Diagnosis', 'RD', NULL, NULL, '2026-03-24 22:50:22', NULL, 'ACTIVE'),
(40, 1, 'Surgical Oncology', 'SO', NULL, NULL, '2026-03-24 22:50:48', NULL, 'ACTIVE'),
(44, 1, 'cse', '', NULL, '', '2026-04-18 05:45:06', NULL, 'ACTIVE'),
(45, 1, 'civil', NULL, NULL, '', '2026-04-18 05:48:38', NULL, 'ACTIVE'),
(46, 1, 'meach', NULL, NULL, '', '2026-04-18 05:51:10', NULL, 'ACTIVE'),
(47, 1, 'Moderator', 'MF', NULL, NULL, '2026-05-05 10:40:24', NULL, 'ACTIVE');

-- --------------------------------------------------------

--
-- Table structure for table `drp_logs`
--

CREATE TABLE `drp_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `hospital_name` varchar(255) NOT NULL,
  `evidence_url` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `drp_logs`
--

INSERT INTO `drp_logs` (`id`, `student_id`, `activity_id`, `section_id`, `start_date`, `end_date`, `hospital_name`, `evidence_url`, `status`, `created_at`, `updated_at`, `faculty_remarks`, `approval_date`) VALUES
(2, 277, 707, 6, '2026-05-09', '2026-05-09', 'PDMC', '/uploads/evidence-1778324345661-54428467.jpeg', 'APPROVED', '2026-05-09 10:59:05', '2026-05-09 12:16:54', 'done', '2026-05-09 17:46:54');

-- --------------------------------------------------------

--
-- Table structure for table `extracurricular_achievements`
--

CREATE TABLE `extracurricular_achievements` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) NOT NULL,
  `section_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `topic` varchar(500) NOT NULL,
  `type` varchar(100) NOT NULL,
  `evidence` varchar(255) DEFAULT NULL,
  `faculty_remark` text DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `extracurricular_achievements`
--

INSERT INTO `extracurricular_achievements` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `topic`, `type`, `evidence`, `faculty_remark`, `status`, `created_at`) VALUES
(2, 277, 29, 13, '2026-05-09', 't2', 'Cultural', 'ACH_Amit_Ingole_1778329536774.jpg', 'done', 'APPROVED', '2026-05-09 12:25:36');

-- --------------------------------------------------------

--
-- Table structure for table `faculty`
--

CREATE TABLE `faculty` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `designation` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `faculty`
--

INSERT INTO `faculty` (`id`, `organization_id`, `admin_id`, `department_id`, `user_id`, `designation`, `is_active`, `created_at`, `updated_at`) VALUES
(108, 1, 5, 6, 271, 'Professor', 1, '2026-05-08 10:17:55', NULL),
(109, 1, 5, 6, 272, 'Associate Professor', 1, '2026-05-08 10:18:39', NULL),
(110, 1, 5, 6, 273, 'Associate Professor', 1, '2026-05-08 10:19:10', NULL),
(111, 1, 5, 11, 274, 'Assistant Professor', 1, '2026-05-08 10:22:15', NULL),
(112, 1, 5, 11, 275, 'Associate Professor', 1, '2026-05-08 10:22:33', NULL),
(113, 1, 5, 11, 276, 'Associate Professor', 1, '2026-05-08 10:22:47', NULL),
(118, 1, 5, 45, 283, 'Non-Teaching', 1, '2026-05-11 09:56:48', '2026-05-11 10:05:01'),
(133, 1, 5, 47, 307, 'Faculty', 1, '2026-05-19 03:55:05', NULL),
(134, 1, 5, 47, 308, 'Faculty', 1, '2026-05-19 05:21:41', NULL),
(142, 1, 5, 6, 317, 'Assistant Professor', 1, '2026-05-21 04:31:05', NULL),
(143, 1, 5, 11, 319, 'Associate Professor', 1, '2026-05-21 04:31:05', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `field_work_logs`
--

CREATE TABLE `field_work_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `topic` varchar(255) NOT NULL,
  `case_description` text DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'pending_faculty',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `field_work_logs`
--

INSERT INTO `field_work_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `topic`, `case_description`, `moderator_id`, `status`, `created_at`, `faculty_remarks`, `approval_date`) VALUES
(5, 277, 710, 6, '2026-05-09', 'f1', 'fsjkdn', 275, 'APPROVED', '2026-05-09 11:11:39', 'done', '2026-05-09 17:44:41'),
(8, 304, 710, 6, '2026-05-21', 'F1', 'Field work ', 276, 'pending_faculty', '2026-05-21 05:00:19', NULL, NULL),
(9, 277, 710, 6, '2026-06-04', 'xbxb', 'sdbsdb', 283, 'PENDING_FACULTY', '2026-06-02 06:24:11', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `formative_assessment_logs`
--

CREATE TABLE `formative_assessment_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `topic` varchar(255) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `submission_date` datetime DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `formative_assessment_logs`
--

INSERT INTO `formative_assessment_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `topic`, `category`, `score`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `submission_date`, `created_at`, `updated_at`) VALUES
(2, 277, 25, 10, '2026-05-09', 'dghfgh', 'MiniCEX', 5, 275, 'APPROVED', 'done', '2026-05-09 18:33:09', '2026-05-09 18:17:05', '2026-05-09 12:47:05', '2026-05-09 13:03:09'),
(5, 277, 25, 10, '2026-06-03', 'sgvsgs', 'MiniCEX', 5, 308, 'APPROVED', 'Bulk approved', '2026-06-03 13:01:34', '2026-06-03 12:57:49', '2026-06-03 07:27:49', '2026-06-03 07:31:34');

-- --------------------------------------------------------

--
-- Table structure for table `group_discussion_logs`
--

CREATE TABLE `group_discussion_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `group_discussion_logs`
--

INSERT INTO `group_discussion_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(7, 277, 11, '2026-05-08', '16:03:00', 'ghfghfhgfh', 275, 'APPROVED', 'Done', '2026-05-09 14:23:35', '2026-05-08 10:35:45', '2026-05-09 08:53:35'),
(18, 277, 11, '2026-05-12', '11:18:00', 'dfgdfgf', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-12 05:49:58', '2026-05-21 04:25:32'),
(19, 277, 11, '2026-05-14', '17:55:00', 'dgfdgfd', 271, 'PENDING_FACULTY', NULL, NULL, '2026-05-14 12:26:21', '2026-05-14 12:26:21'),
(20, 277, 11, '2026-05-15', '17:26:00', 'cvbcvbv', 274, 'PENDING_FACULTY', NULL, NULL, '2026-05-15 11:56:24', '2026-05-15 11:56:24'),
(21, 277, 11, '2026-05-16', '09:49:00', 'fghgfh', 271, 'PENDING_FACULTY', NULL, NULL, '2026-05-16 04:19:38', '2026-05-16 04:19:38'),
(22, 304, 11, '2026-05-19', '09:05:00', 'Gd1', 307, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 03:44:24', '2026-05-19 05:19:37'),
(24, 304, 11, '2026-05-19', '09:24:00', 'GD2', 307, 'APPROVED', 'done', '2026-05-19 09:27:46', '2026-05-19 03:55:14', '2026-05-19 03:57:46'),
(26, 277, 11, '2026-06-02', '11:48:00', 'svvv', 307, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:19:22', '2026-06-02 06:19:22'),
(27, 277, 11, '2026-06-02', '11:51:00', 'vsvsv', 283, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:22:11', '2026-06-02 06:22:11'),
(28, 277, 11, '2026-05-07', '11:55:00', 'svsvsv', 319, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:22:19', '2026-06-02 06:22:19'),
(29, 277, 11, '2026-06-02', '11:52:00', 'svsv', 276, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:22:26', '2026-06-02 06:22:26'),
(30, 277, 11, '2026-05-14', '11:54:00', 'svsvs', 275, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:22:34', '2026-06-02 06:22:34'),
(31, 277, 11, '2026-05-17', '11:55:00', 'wvsv', 319, 'PENDING_FACULTY', NULL, NULL, '2026-06-02 06:22:46', '2026-06-02 06:22:46');

-- --------------------------------------------------------

--
-- Table structure for table `guest_lecture_logs`
--

CREATE TABLE `guest_lecture_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `guest_name` varchar(255) DEFAULT NULL,
  `guest_details` text DEFAULT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `guest_lecture_logs`
--

INSERT INTO `guest_lecture_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `guest_name`, `guest_details`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(2, 277, 498, '2026-05-09', '15:27:00', 'BIology', 'Dr. Rohit ', 'Bio', NULL, 'APPROVED', 'ok done', '2026-05-09 15:36:00', '2026-05-09 10:02:59', '2026-05-09 10:06:00'),
(3, 304, 498, '2026-05-19', '09:57:00', 'L1', 'G1', 'Gd', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:28:25', '2026-05-19 04:28:25');

-- --------------------------------------------------------

--
-- Table structure for table `health_camp_logs`
--

CREATE TABLE `health_camp_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `duration` varchar(100) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'pending_faculty',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `health_camp_logs`
--

INSERT INTO `health_camp_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `duration`, `title`, `description`, `location`, `status`, `created_at`, `faculty_remarks`, `approval_date`) VALUES
(4, 277, 711, 6, '2026-05-09', '12', 'Health Camp', 'h12', 'amravti', 'APPROVED', '2026-05-09 11:13:48', 'done', '2026-05-09 17:47:28'),
(8, 304, 711, 6, '2026-05-21', '4', 't1', 'dfg', 'akola', 'pending_faculty', '2026-05-21 05:42:22', NULL, NULL),
(9, 304, 711, 6, '2026-05-21', '4', 'T3', 'Dfghh', 'Amravati ', 'pending_faculty', '2026-05-21 05:42:58', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `hod`
--

CREATE TABLE `hod` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `journal_club_logs`
--

CREATE TABLE `journal_club_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `presented_attended` enum('Presented','Attended') NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `journal_club_logs`
--

INSERT INTO `journal_club_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `presented_attended`, `certificate_path`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(2, 277, 14, '2026-05-09', '14:25:00', 'Brian', 'Presented', NULL, 275, 'APPROVED', 'Good Jop', '2026-05-09 14:27:25', '2026-05-09 08:56:33', '2026-05-09 08:57:25'),
(3, 277, 14, '2026-05-15', '17:27:00', 'cvbv', 'Attended', NULL, 273, 'PENDING_FACULTY', NULL, NULL, '2026-05-15 11:57:26', '2026-05-15 11:57:26'),
(4, 277, 14, '2026-05-15', '17:27:00', 'cvbcb', 'Presented', NULL, 273, 'PENDING_FACULTY', NULL, NULL, '2026-05-15 11:57:32', '2026-05-15 11:57:32'),
(5, 304, 14, '2026-05-19', '09:42:00', 'J1', 'Attended', NULL, 307, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:12:42', '2026-05-19 04:12:42');

-- --------------------------------------------------------

--
-- Table structure for table `lab_activity_logs`
--

CREATE TABLE `lab_activity_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `topic` text NOT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lab_activity_logs`
--

INSERT INTO `lab_activity_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `topic`, `moderator_id`, `status`, `created_at`, `updated_at`, `faculty_remarks`, `approval_date`) VALUES
(3, 277, 709, 6, '2026-05-09', 'lab1', 275, 'APPROVED', '2026-05-09 11:11:20', '2026-05-09 11:33:31', NULL, NULL),
(4, 304, 709, 6, '2026-05-21', 'Lab1h', 307, 'PENDING_FACULTY', '2026-05-21 04:58:47', '2026-05-21 04:58:56', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `lecture_attend_logs`
--

CREATE TABLE `lecture_attend_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(255) NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lecture_attend_logs`
--

INSERT INTO `lecture_attend_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(26, 277, 10, '2026-05-16', '09:49:00', 'dfhfghgf', NULL, 'APPROVED', NULL, '2026-05-16 09:49:24', '2026-05-16 04:19:24', '2026-05-16 04:19:24'),
(27, 277, 10, '2026-05-16', '09:49:00', 'fghgh', NULL, 'APPROVED', NULL, '2026-05-16 09:49:30', '2026-05-16 04:19:30', '2026-05-16 04:19:30'),
(28, 304, 10, '2026-05-18', '00:00:00', 'Lecture 1', NULL, 'APPROVED', NULL, '2026-05-18 12:25:15', '2026-05-18 06:55:15', '2026-05-18 06:55:15'),
(29, 304, 10, '2026-05-18', '12:27:00', 'lectured 2', NULL, 'APPROVED', NULL, '2026-05-18 12:27:32', '2026-05-18 06:57:32', '2026-05-18 06:57:32'),
(30, 304, 10, '2026-05-19', '15:00:00', 'Lectured5', NULL, 'APPROVED', NULL, '2026-05-19 08:52:08', '2026-05-19 03:22:08', '2026-05-19 03:22:08');

-- --------------------------------------------------------

--
-- Table structure for table `logs`
--

CREATE TABLE `logs` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) DEFAULT 1,
  `log_type` enum('LOG','SYNOPSIS','THESIS') DEFAULT 'LOG',
  `student_id` int(11) NOT NULL,
  `student_name` varchar(255) DEFAULT NULL,
  `department_id` int(11) DEFAULT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `competency_id` int(11) DEFAULT NULL,
  `department` varchar(255) DEFAULT NULL,
  `competency_code` varchar(50) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `date` datetime DEFAULT NULL,
  `end_date` varchar(255) DEFAULT NULL,
  `duration_minutes` int(11) DEFAULT NULL,
  `case_description` text DEFAULT NULL,
  `status` enum('DRAFT','PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'DRAFT',
  `faculty_id` int(11) DEFAULT NULL,
  `faculty_name` varchar(255) DEFAULT NULL,
  `faculty_remarks` text DEFAULT NULL,
  `submission_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `approval_date` timestamp NULL DEFAULT NULL,
  `evidence_url` varchar(255) DEFAULT NULL,
  `topic` varchar(500) DEFAULT NULL,
  `setting` varchar(500) DEFAULT NULL,
  `correlation` varchar(500) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `moderator` text DEFAULT NULL,
  `feedback` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `log_activities`
--

CREATE TABLE `log_activities` (
  `id` int(11) NOT NULL,
  `section_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `competency_id` int(11) DEFAULT NULL,
  `requires_evidence` tinyint(1) DEFAULT 0,
  `max_entries` int(11) DEFAULT 0,
  `display_order` int(11) DEFAULT 0,
  `is_fixed` tinyint(1) DEFAULT 0,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `category` varchar(50) DEFAULT 'GENERIC',
  `syllabus_items` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `log_activities`
--

INSERT INTO `log_activities` (`id`, `section_id`, `name`, `description`, `competency_id`, `requires_evidence`, `max_entries`, `display_order`, `is_fixed`, `status`, `category`, `syllabus_items`, `created_at`) VALUES
(1, 1, 'Thesis', NULL, NULL, 1, 0, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 08:29:44'),
(2, 1, 'seminar', NULL, NULL, 0, 5, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 09:24:33'),
(3, 1, 'journal', NULL, NULL, 0, 4, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 09:24:46'),
(4, 1, 'case study presentation', NULL, NULL, 0, 2, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 09:25:11'),
(5, 2, 'mini clinical evaluation excercises ', NULL, NULL, 0, 2, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 11:00:25'),
(6, 2, 'case based discusssion ', NULL, NULL, 0, 3, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-03-29 11:00:51'),
(9, 4, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-02 08:18:00'),
(10, 5, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-02 08:20:39'),
(11, 5, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-02 08:20:57'),
(12, 5, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-02 08:21:22'),
(14, 5, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-03 08:26:35'),
(15, 9, 'Curricular Achievements', NULL, NULL, 0, 0, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-04-03 09:40:03'),
(16, 9, 'Extacurricular Achievements', NULL, NULL, 0, 0, 0, 0, 'ACTIVE', 'GENERIC', NULL, '2026-04-03 09:40:17'),
(20, 3, 'Departmental Roles and Responsibilities', NULL, NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Residency Rules\"},{\"sr\":\"2\",\"text\":\"Leave rules\"},{\"sr\":\"3\",\"text\":\"Hostel Rules\"}]', '2026-04-03 10:26:25'),
(22, 6, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', '[]', '2026-04-04 13:23:09'),
(23, 7, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', '[{\"sr\":\"A\",\"text\":\"Attitudes\"},{\"sr\":\"1\",\"text\":\"Interest, Motivation, Initiative\"},{\"sr\":\"2\",\"text\":\"Helpfulness, Respect for others\"},{\"sr\":\"3\",\"text\":\"Punctuality, Responsibility\"},{\"sr\":\"4\",\"text\":\"Ability to take Advice & Criticism\"},{\"sr\":\"B\",\"text\":\"Ethics & Values\"},{\"sr\":\"1\",\"text\":\"Trustworthiness\"},{\"sr\":\"2\",\"text\":\"Confidentiality, Taking Consent\"},{\"sr\":\"C\",\"text\":\"Responsiveness\"},{\"sr\":\"1\",\"text\":\"Proactiveness, Preparedness\"},{\"sr\":\"2\",\"text\":\"Prioritizing, Appropriateness\"},{\"sr\":\"3\",\"text\":\"Response to Error\"},{\"sr\":\"D\",\"text\":\"Communication\"},{\"sr\":\"1\",\"text\":\"Doctor-Patient\"},{\"sr\":\"2\",\"text\":\"Doctor-Caregiver\"},{\"sr\":\"3\",\"text\":\"Intradepartmental\"},{\"sr\":\"4\",\"text\":\"Interdepartmental\"},{\"sr\":\"E\",\"text\":\"Emotion skills\"},{\"sr\":\"1\",\"text\":\"Emotion Regulation\"},{\"sr\":\"2\",\"text\":\"Asking for help\"},{\"sr\":\"3\",\"text\":\"Active listening, Empathy\"},{\"sr\":\"F\",\"text\":\"Cognitive skills\"},{\"sr\":\"1\",\"text\":\"Critical Thinking\"},{\"sr\":\"2\",\"text\":\"Creative Thinking\"},{\"sr\":\"3\",\"text\":\"Problem Solving\"},{\"sr\":\"4\",\"text\":\"Decision making\"}]', '2026-04-06 05:42:38'),
(25, 10, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', '[{\"sr\":\"A\",\"text\":\"ATTENDANCE\"},{\"sr\":\"a\",\"text\":\"Regular /Irregular\"},{\"sr\":\"b\",\"text\":\"Total leave taken during the term\"},{\"sr\":\"B\",\"text\":\"TECHNICAL PERFORMANCE (Good/Fair/Poor)\"},{\"sr\":\"a\",\"text\":\"Theory/knowledge (K/KH)\"},{\"sr\":\"b\",\"text\":\"Practical/Clinical (S/SH)\"},{\"sr\":\"c\",\"text\":\"Procedural (P)\"},{\"sr\":\"C\",\"text\":\"ATTITUDE AND BEHAVIOURAL PROBLEMS (Good/Fair/Poor)\"},{\"sr\":\"a\",\"text\":\"Attitude towards learning\"},{\"sr\":\"b\",\"text\":\"Attitude towards work\"},{\"sr\":\"c\",\"text\":\"Patients and their relatives\"},{\"sr\":\"d\",\"text\":\"Co-workers / Team\"},{\"sr\":\"e\",\"text\":\"Complaints against resident if any\"},{\"sr\":\"f\",\"text\":\"Steps taken in relation to (e) e.g. verbal /written memo\"},{\"sr\":\"D\",\"text\":\"TEACHING ABILITY(numbers & topics) (Good/Fair/Poor)\"},{\"sr\":\"a\",\"text\":\"Teachings or Clinics taken/month\"},{\"sr\":\"b\",\"text\":\"Assignments Assessment\"},{\"sr\":\"E\",\"text\":\"RESEARCH AND LEARNING (with details) (Good/Fair/Poor)\"},{\"sr\":\"a\",\"text\":\"Dissertation subject, progress & review\"},{\"sr\":\"b\",\"text\":\"Participation in Academic Activities (1. Lectures 2. Seminars/CMEs 3. Journal clubs 4. Case Conferences)\"},{\"sr\":\"F\",\"text\":\"LOGBOOK MAINTENANCE Regularity Good/Fair/Poor\"},{\"sr\":\"G\",\"text\":\"OVERALL ASSESSMENT Good/Fair/Poor\"},{\"sr\":\"H\",\"text\":\"REMARKS\"},{\"sr\":\"a\",\"text\":\"whether term granted or not (Y/N)\"},{\"sr\":\"b\",\"text\":\"whether he/she should be continued or not (Y/N)\"}]', '2026-04-06 08:15:01'),
(26, 12, 'Trainee\'s Feedback Form', NULL, NULL, 0, 0, 1, 0, 'ACTIVE', 'APPRAISAL', NULL, '2026-04-06 10:33:51'),
(27, 11, 'Trainee\'s Feedback Form', NULL, NULL, 0, 0, 1, 0, 'INACTIVE', 'APPRAISAL', NULL, '2026-04-06 10:33:51'),
(28, 13, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', '[]', '2026-04-07 09:17:17'),
(29, 13, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', '[]', '2026-04-07 09:17:32'),
(31, 3, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(34, 14, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(35, 14, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(36, 15, 'Thesis5', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(37, 16, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(38, 16, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(39, 16, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(41, 16, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(42, 17, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(43, 18, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(45, 19, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(46, 19, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(47, 20, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(50, 21, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(51, 21, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(52, 22, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(53, 23, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(54, 23, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(55, 23, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(57, 23, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(58, 24, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(59, 25, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(61, 26, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(62, 26, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(63, 27, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(66, 28, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(67, 28, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(68, 29, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(69, 30, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(70, 30, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(71, 30, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(73, 30, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(74, 31, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(75, 32, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(77, 33, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(78, 33, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(79, 34, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(82, 35, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(83, 35, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(84, 36, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(85, 37, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(86, 37, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(87, 37, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(89, 37, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(90, 38, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(91, 39, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(93, 40, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(94, 40, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(95, 41, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(98, 42, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(99, 42, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(100, 43, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(101, 44, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(102, 44, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(103, 44, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(105, 44, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(106, 45, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(107, 46, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(109, 47, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(110, 47, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(111, 48, 'Formative Assessments', NULL, NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', '[]', '2026-04-07 09:38:25'),
(114, 49, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(115, 49, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(116, 50, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(117, 51, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(118, 51, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(119, 51, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(121, 51, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(122, 52, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(123, 53, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(125, 54, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(126, 54, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(127, 55, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(130, 56, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(131, 56, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(132, 57, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(133, 58, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(134, 58, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(135, 58, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(137, 58, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(138, 59, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(139, 60, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(141, 61, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(142, 61, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(143, 62, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(146, 63, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(147, 63, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(148, 64, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(149, 65, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(150, 65, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(151, 65, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(153, 65, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(154, 66, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(155, 67, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:25'),
(157, 68, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(158, 68, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(159, 69, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:25'),
(162, 70, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(163, 70, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(164, 71, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(165, 72, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(166, 72, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(167, 72, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(169, 72, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(170, 73, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:25'),
(171, 74, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(173, 75, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(174, 75, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(175, 76, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(178, 77, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(179, 77, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(180, 78, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(181, 79, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(182, 79, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(183, 79, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(185, 79, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(186, 80, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(187, 81, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(189, 82, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(190, 82, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(191, 83, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(194, 84, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(195, 84, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(196, 85, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(197, 86, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(198, 86, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(199, 86, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(201, 86, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(202, 87, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(203, 88, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(205, 89, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(206, 89, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(207, 90, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(210, 91, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(211, 91, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(212, 92, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(213, 93, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(214, 93, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(215, 93, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(217, 93, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(218, 94, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(219, 95, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(221, 96, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(222, 96, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(223, 97, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(226, 98, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(227, 98, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(228, 99, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(229, 100, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(230, 100, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(231, 100, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(233, 100, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(234, 101, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(235, 102, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(237, 103, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(238, 103, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(239, 104, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(242, 105, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(243, 105, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(244, 106, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(245, 107, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(246, 107, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(247, 107, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(249, 107, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(250, 108, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(251, 109, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(253, 110, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(254, 110, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(255, 111, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(258, 112, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(259, 112, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(260, 113, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(261, 114, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(262, 114, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(263, 114, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(265, 114, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(266, 115, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(267, 116, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(269, 117, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(270, 117, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(271, 118, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(274, 119, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(275, 119, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(276, 120, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(277, 121, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(278, 121, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(279, 121, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(281, 121, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(282, 122, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(283, 123, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(285, 124, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(286, 124, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(287, 125, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(290, 126, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(291, 126, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(292, 127, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(293, 128, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(294, 128, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(295, 128, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(297, 128, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(298, 129, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(299, 130, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(301, 131, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(302, 131, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(303, 132, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(306, 133, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(307, 133, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(308, 134, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(309, 135, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(310, 135, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(311, 135, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(313, 135, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(314, 136, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(315, 137, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(317, 138, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(318, 138, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(319, 139, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(322, 140, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(323, 140, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(324, 141, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(325, 142, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(326, 142, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(327, 142, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(329, 142, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(330, 143, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(331, 144, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:26'),
(333, 145, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(334, 145, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(335, 146, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:26'),
(338, 147, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(339, 147, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(340, 148, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(341, 149, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(342, 149, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(343, 149, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:26'),
(345, 149, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(346, 150, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(347, 151, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(349, 152, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(350, 152, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(351, 153, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(354, 154, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(355, 154, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(356, 155, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(357, 156, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(358, 156, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(359, 156, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(361, 156, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(362, 157, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(363, 158, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(365, 159, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(366, 159, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(367, 160, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(370, 161, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(371, 161, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(372, 162, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(373, 163, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(374, 163, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(375, 163, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(377, 163, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(378, 164, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(379, 165, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(381, 166, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(382, 166, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(383, 167, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(386, 168, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(387, 168, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(388, 169, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(389, 170, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(390, 170, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(391, 170, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(393, 170, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(394, 171, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(395, 172, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(397, 173, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(398, 173, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(399, 174, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(402, 175, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(403, 175, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(404, 176, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(405, 177, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(406, 177, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(407, 177, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(409, 177, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(410, 178, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(411, 179, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(413, 180, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(414, 180, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(415, 181, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(418, 182, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(419, 182, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(420, 183, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(421, 184, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(422, 184, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(423, 184, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(425, 184, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(426, 185, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(427, 186, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(429, 187, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(430, 187, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(431, 188, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(434, 189, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(435, 189, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(436, 190, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(437, 191, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(438, 191, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(439, 191, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(441, 191, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(442, 192, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(443, 193, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(445, 194, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(446, 194, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(447, 195, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(450, 196, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(451, 196, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(452, 197, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(453, 198, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(454, 198, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(455, 198, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(457, 198, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(458, 199, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(459, 200, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(461, 201, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(462, 201, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(463, 202, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(466, 203, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(467, 203, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(468, 204, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(469, 205, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(470, 205, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(471, 205, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(473, 205, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(474, 206, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(475, 207, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(477, 208, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(478, 208, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(479, 209, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(482, 210, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(483, 210, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(484, 211, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(485, 212, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(486, 212, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(487, 212, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(489, 212, 'Journal Clubs Attended', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(490, 213, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(491, 214, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-07 09:38:27'),
(493, 215, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(494, 215, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-07 09:38:27'),
(495, 216, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-07 09:38:27'),
(496, 14, 'Case Presentation', NULL, NULL, 0, 0, 0, 0, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Case Presentation\"}]', '2026-04-10 09:19:20'),
(497, 5, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(498, 5, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(499, 5, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(500, 5, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(501, 5, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(502, 5, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(503, 5, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(504, 37, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(505, 37, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(506, 37, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(507, 37, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(508, 37, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(509, 37, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(510, 37, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(511, 16, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(512, 16, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(513, 16, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(514, 16, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(515, 16, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(516, 16, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(517, 16, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(518, 23, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(519, 23, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(520, 23, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(521, 23, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(522, 23, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(523, 23, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(524, 23, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(525, 30, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(526, 30, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(527, 30, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(528, 30, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(529, 30, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(530, 30, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(531, 30, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(532, 65, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(533, 65, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(534, 65, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(535, 65, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(536, 65, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(537, 65, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(538, 65, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(539, 51, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37');
INSERT INTO `log_activities` (`id`, `section_id`, `name`, `description`, `competency_id`, `requires_evidence`, `max_entries`, `display_order`, `is_fixed`, `status`, `category`, `syllabus_items`, `created_at`) VALUES
(540, 51, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(541, 51, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(542, 51, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(543, 51, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(544, 51, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(545, 51, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(546, 72, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(547, 72, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(548, 72, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(549, 72, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(550, 72, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(551, 72, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(552, 72, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(553, 100, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(554, 100, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(555, 100, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(556, 100, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(557, 100, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(558, 100, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(559, 100, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(560, 86, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(561, 86, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(562, 86, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(563, 86, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(564, 86, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(565, 86, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(566, 86, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(567, 114, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(568, 114, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(569, 114, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(570, 114, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(571, 114, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(572, 114, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(573, 114, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(574, 121, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(575, 121, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(576, 121, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(577, 121, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(578, 121, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(579, 121, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(580, 121, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(581, 149, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(582, 149, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(583, 149, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(584, 149, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(585, 149, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(586, 149, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(587, 149, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(588, 44, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(589, 44, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(590, 44, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(591, 44, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(592, 44, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(593, 44, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(594, 44, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(595, 156, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(596, 156, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(597, 156, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(598, 156, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(599, 156, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(600, 156, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(601, 156, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(602, 163, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(603, 163, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(604, 163, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(605, 163, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(606, 163, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(607, 163, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(608, 163, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(609, 191, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(610, 191, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(611, 191, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(612, 191, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(613, 191, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(614, 191, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(615, 191, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(616, 58, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(617, 58, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(618, 58, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(619, 58, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(620, 58, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(621, 58, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(622, 58, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(623, 184, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(624, 184, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(625, 184, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(626, 184, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(627, 184, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(628, 184, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(629, 184, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(630, 212, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(631, 212, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(632, 212, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(633, 212, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(634, 212, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(635, 212, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(636, 212, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(637, 79, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(638, 79, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(639, 79, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(640, 79, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(641, 79, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(642, 79, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(643, 79, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(644, 198, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(645, 198, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(646, 198, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(647, 198, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(648, 198, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(649, 198, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(650, 198, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(651, 93, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(652, 93, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(653, 93, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(654, 93, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(655, 93, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(656, 93, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(657, 93, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:37'),
(658, 107, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(659, 107, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(660, 107, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(661, 107, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(662, 107, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:37'),
(663, 107, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(664, 107, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(665, 128, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(666, 128, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(667, 128, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(668, 128, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(669, 128, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(670, 128, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(671, 128, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(672, 135, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(673, 135, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(674, 135, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(675, 135, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(676, 135, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(677, 135, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(678, 135, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(679, 142, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(680, 142, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(681, 142, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(682, 142, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(683, 142, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(684, 142, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(685, 142, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(686, 170, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(687, 170, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(688, 170, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(689, 170, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(690, 170, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(691, 170, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(692, 170, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(693, 177, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(694, 177, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(695, 177, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(696, 177, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(697, 177, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(698, 177, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(699, 177, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(700, 205, 'Case Presentation', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(701, 205, 'Guest Lectures', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(702, 205, 'Teaching Activity', '', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(703, 205, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(704, 205, 'CME', 'Continuing Medical Education', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(705, 205, 'Workshop', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:23:38'),
(706, 205, 'Inter Departmental Meeting', '', NULL, 0, 0, 12, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Interdepartmental Meeting\"},{\"sr\":\"3\",\"text\":\"Counseling Meeting\"},{\"sr\":\"4\",\"text\":\"Others\"}]', '2026-04-10 09:23:38'),
(707, 6, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(708, 6, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(709, 6, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(710, 6, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(711, 6, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(712, 38, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(713, 38, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(714, 38, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(715, 38, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(716, 38, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(717, 17, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(718, 17, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(719, 17, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(720, 17, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(721, 17, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(722, 24, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(723, 24, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(724, 24, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(725, 24, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(726, 24, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(727, 31, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(728, 31, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(729, 31, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(730, 31, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(731, 31, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(732, 66, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(733, 66, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(734, 66, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:42'),
(735, 66, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(736, 66, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(737, 52, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(738, 52, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(739, 52, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(740, 52, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(741, 52, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(742, 73, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(743, 73, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(744, 73, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(745, 73, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(746, 73, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(747, 101, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(748, 101, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(749, 101, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(750, 101, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(751, 101, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(752, 87, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(753, 87, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(754, 87, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(755, 87, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(756, 87, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(757, 115, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(758, 115, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(759, 115, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(760, 115, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(761, 115, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(762, 122, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(763, 122, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(764, 122, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(765, 122, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(766, 122, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(767, 150, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(768, 150, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(769, 150, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(770, 150, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(771, 150, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(772, 45, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(773, 45, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(774, 45, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(775, 45, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(776, 45, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(777, 157, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(778, 157, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(779, 157, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(780, 157, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(781, 157, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(782, 164, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(783, 164, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(784, 164, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(785, 164, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(786, 164, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(787, 192, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(788, 192, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(789, 192, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(790, 192, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(791, 192, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(792, 59, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(793, 59, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(794, 59, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(795, 59, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(796, 59, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(797, 185, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(798, 185, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(799, 185, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(800, 185, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(801, 185, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(802, 213, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(803, 213, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(804, 213, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(805, 213, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(806, 213, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(807, 80, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(808, 80, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(809, 80, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(810, 80, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(811, 80, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(812, 199, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(813, 199, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(814, 199, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(815, 199, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(816, 199, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(817, 94, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(818, 94, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(819, 94, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(820, 94, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(821, 94, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(822, 108, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(823, 108, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(824, 108, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(825, 108, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(826, 108, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(827, 129, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(828, 129, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(829, 129, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(830, 129, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(831, 129, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(832, 136, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(833, 136, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(834, 136, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(835, 136, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(836, 136, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(837, 143, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(838, 143, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(839, 143, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(840, 143, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(841, 143, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(842, 171, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(843, 171, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(844, 171, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(845, 171, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(846, 171, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(847, 178, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(848, 178, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(849, 178, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(850, 178, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(851, 178, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(852, 206, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(853, 206, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(854, 206, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(855, 206, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(856, 206, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-10 09:29:43'),
(919, 248, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(920, 248, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(921, 249, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(922, 250, 'Theory lectures attended', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(923, 250, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(924, 250, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(925, 250, 'Journal Clubs Attended', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(926, 250, 'Case Presentation', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(927, 250, 'Guest Lectures', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(928, 250, 'Teaching Activity', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(929, 250, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(930, 250, 'CME', 'Continuing Medical Education', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(931, 250, 'Workshop', '', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(932, 250, 'Inter Departmental Meeting', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Inter Departmental Meeting\"}]', '2026-04-17 07:25:34'),
(933, 251, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(934, 251, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(935, 251, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(936, 251, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(937, 251, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(938, 251, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(939, 252, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-17 07:25:34'),
(941, 253, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(942, 253, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-17 07:25:34'),
(943, 254, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-17 07:25:34'),
(946, 255, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(947, 255, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(948, 256, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(949, 257, 'Theory lectures', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(950, 257, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(951, 257, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(952, 257, 'Journal Clubs Attended', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(953, 257, 'Case Presentation', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(954, 257, 'Guest Lectures', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(955, 257, 'Teaching Activity', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(956, 257, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(957, 257, 'CME', 'Continuing Medical Education', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(958, 257, 'Workshop', '', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(959, 257, 'Inter Departmental Meeting', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Inter Departmental Meeting\"}]', '2026-04-18 05:45:07'),
(960, 258, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(961, 258, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(962, 258, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(963, 258, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(964, 258, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(965, 258, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(966, 259, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-18 05:45:07'),
(968, 260, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(969, 260, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:45:07'),
(970, 261, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-18 05:45:07'),
(973, 262, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:39'),
(974, 262, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:39'),
(975, 263, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:39'),
(976, 264, 'Theory lectures', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:39'),
(977, 264, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:39'),
(978, 264, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(979, 264, 'Journal Clubs Attended', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(980, 264, 'Case Presentation', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(981, 264, 'Guest Lectures', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(982, 264, 'Teaching Activity', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(983, 264, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(984, 264, 'CME', 'Continuing Medical Education', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(985, 264, 'Workshop', '', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(986, 264, 'Inter Departmental Meeting', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Inter Departmental Meeting\"}]', '2026-04-18 05:48:40'),
(987, 265, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(988, 265, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(989, 265, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(990, 265, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(991, 265, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(992, 265, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(993, 266, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-18 05:48:40'),
(995, 267, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(996, 267, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:48:40'),
(997, 268, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-18 05:48:40'),
(1000, 269, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1001, 269, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1002, 270, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1003, 271, 'Theory lectures', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1004, 271, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1005, 271, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1006, 271, 'Journal Clubs Attended', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1007, 271, 'Case Presentation', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1008, 271, 'Guest Lectures', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1009, 271, 'Teaching Activity', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1010, 271, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1011, 271, 'CME', 'Continuing Medical Education', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1012, 271, 'Workshop', '', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1013, 271, 'Inter Departmental Meeting', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Inter Departmental Meeting\"}]', '2026-04-18 05:51:10'),
(1014, 272, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1015, 272, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:10'),
(1016, 272, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:11'),
(1017, 272, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:11'),
(1018, 272, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:11'),
(1019, 272, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:11'),
(1020, 273, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-04-18 05:51:12'),
(1022, 274, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:12'),
(1023, 274, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-04-18 05:51:12'),
(1024, 275, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-04-18 05:51:12'),
(1025, 276, 'new1', 'g', NULL, 0, 0, 1, 0, 'ACTIVE', 'ACADEMIC', '[]', '2026-05-04 10:13:08'),
(1028, 277, 'Departmental Roles and Responsibilities', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1029, 277, 'PG orientation schedule', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1030, 278, 'Thesis', '*Topic selection and submission in 3months (1st Year)', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1031, 279, 'Theory lectures', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1032, 279, 'Group discussion', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1033, 279, 'Seminar', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1034, 279, 'Journal Clubs Attended', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1035, 279, 'Case Presentation', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1036, 279, 'Guest Lectures', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1037, 279, 'Teaching Activity', '', NULL, 0, 0, 7, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24');
INSERT INTO `log_activities` (`id`, `section_id`, `name`, `description`, `competency_id`, `requires_evidence`, `max_entries`, `display_order`, `is_fixed`, `status`, `category`, `syllabus_items`, `created_at`) VALUES
(1038, 279, 'BCBR', 'Basic Course in Biomedical Research', NULL, 0, 0, 8, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1039, 279, 'CME', 'Continuing Medical Education', NULL, 0, 0, 9, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1040, 279, 'Workshop', '', NULL, 0, 0, 10, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1041, 279, 'Inter Departmental Meeting', '', NULL, 0, 0, 11, 1, 'ACTIVE', 'GENERIC', '[{\"sr\":\"1\",\"text\":\"Mortality Meeting\"},{\"sr\":\"2\",\"text\":\"Inter Departmental Meeting\"}]', '2026-05-05 10:40:24'),
(1042, 280, 'Rotation in various departments/fields', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1043, 280, 'DRP', 'Departmental Rotation Program', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1044, 280, 'Clinical Activity', '', NULL, 0, 0, 3, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1045, 280, 'Lab Activity', '', NULL, 0, 0, 4, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1046, 280, 'Field Work', '', NULL, 0, 0, 5, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1047, 280, 'Health Camps', '', NULL, 0, 0, 6, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1048, 281, 'AETCOM', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'AETCOM', NULL, '2026-05-05 10:40:24'),
(1050, 282, 'Curricular Achievements', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1051, 282, 'Extacurricular Achievements', '', NULL, 0, 0, 2, 1, 'ACTIVE', 'GENERIC', NULL, '2026-05-05 10:40:24'),
(1052, 283, 'Formative Assessments', '', NULL, 0, 0, 1, 1, 'ACTIVE', 'FORMATIVE', NULL, '2026-05-05 10:40:24'),
(1053, 10, 'Terminal Exam', NULL, NULL, 0, 0, 0, 0, 'ACTIVE', 'TERMINAL', NULL, '2026-05-09 13:13:23'),
(1054, 20, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1055, 27, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1056, 34, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1057, 41, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1058, 48, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1059, 55, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1060, 62, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1061, 69, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1062, 76, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1063, 83, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1064, 90, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1065, 97, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1066, 104, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1067, 111, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1068, 118, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1069, 125, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1070, 132, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1071, 139, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1072, 146, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1073, 153, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1074, 160, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1075, 167, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1076, 174, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1077, 181, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1078, 188, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1079, 195, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1080, 202, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1081, 209, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1082, 216, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1083, 254, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1084, 261, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1085, 268, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1086, 275, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32'),
(1087, 283, 'Terminal Exam', NULL, NULL, 0, 0, 2, 1, 'ACTIVE', 'TERMINAL', NULL, '2026-05-13 08:22:32');

-- --------------------------------------------------------

--
-- Table structure for table `log_evidences`
--

CREATE TABLE `log_evidences` (
  `id` int(11) NOT NULL,
  `log_id` int(11) NOT NULL,
  `storage_key` varchar(255) NOT NULL,
  `original_name` varchar(255) DEFAULT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `file_size_kb` int(11) DEFAULT NULL,
  `uploaded_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `log_sections`
--

CREATE TABLE `log_sections` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `is_fixed` tinyint(1) DEFAULT 0,
  `name` varchar(255) NOT NULL,
  `display_order` int(11) DEFAULT 0,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `log_sections`
--

INSERT INTO `log_sections` (`id`, `organization_id`, `department_id`, `is_fixed`, `name`, `display_order`, `status`, `created_at`) VALUES
(1, 1, 0, 0, 'Academics', 1, 'ACTIVE', '2026-03-29 08:13:28'),
(2, 1, 0, 0, 'clinical skills', 2, 'ACTIVE', '2026-03-29 10:59:45'),
(3, 1, 6, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-03-31 10:17:37'),
(4, 1, 6, 1, 'Research', 2, 'ACTIVE', '2026-04-02 06:58:52'),
(5, 1, 6, 1, 'Academic', 3, 'ACTIVE', '2026-04-02 06:59:02'),
(6, 1, 6, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-02 06:59:13'),
(7, 1, 6, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-02 06:59:56'),
(10, 1, 6, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-03 10:27:46'),
(12, 1, 0, 0, 'Trainee Feedback', 99, 'ACTIVE', '2026-04-06 10:33:51'),
(13, 1, 6, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(14, 1, 11, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(15, 1, 11, 1, 'Research5', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(16, 1, 11, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(17, 1, 11, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(18, 1, 11, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(19, 1, 11, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(20, 1, 11, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(21, 1, 12, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(22, 1, 12, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(23, 1, 12, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(24, 1, 12, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(25, 1, 12, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(26, 1, 12, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(27, 1, 12, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(28, 1, 13, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(29, 1, 13, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(30, 1, 13, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(31, 1, 13, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(32, 1, 13, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(33, 1, 13, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(34, 1, 13, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(35, 1, 10, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(36, 1, 10, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(37, 1, 10, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(38, 1, 10, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(39, 1, 10, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(40, 1, 10, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(41, 1, 10, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(42, 1, 23, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(43, 1, 23, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(44, 1, 23, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(45, 1, 23, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(46, 1, 23, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(47, 1, 23, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(48, 1, 23, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(49, 1, 15, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(50, 1, 15, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(51, 1, 15, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(52, 1, 15, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(53, 1, 15, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(54, 1, 15, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(55, 1, 15, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(56, 1, 27, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(57, 1, 27, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(58, 1, 27, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(59, 1, 27, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(60, 1, 27, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(61, 1, 27, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(62, 1, 27, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(63, 1, 14, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(64, 1, 14, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(65, 1, 14, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(66, 1, 14, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(67, 1, 14, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(68, 1, 14, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(69, 1, 14, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(70, 1, 16, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(71, 1, 16, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(72, 1, 16, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(73, 1, 16, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(74, 1, 16, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(75, 1, 16, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(76, 1, 16, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(77, 1, 30, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(78, 1, 30, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(79, 1, 30, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(80, 1, 30, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(81, 1, 30, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(82, 1, 30, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(83, 1, 30, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(84, 1, 18, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(85, 1, 18, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(86, 1, 18, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(87, 1, 18, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(88, 1, 18, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(89, 1, 18, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(90, 1, 18, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(91, 1, 32, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(92, 1, 32, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(93, 1, 32, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(94, 1, 32, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(95, 1, 32, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(96, 1, 32, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(97, 1, 32, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(98, 1, 17, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(99, 1, 17, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(100, 1, 17, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(101, 1, 17, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(102, 1, 17, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(103, 1, 17, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(104, 1, 17, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(105, 1, 33, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(106, 1, 33, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(107, 1, 33, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(108, 1, 33, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(109, 1, 33, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(110, 1, 33, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(111, 1, 33, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(112, 1, 20, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(113, 1, 20, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(114, 1, 20, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(115, 1, 20, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(116, 1, 20, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(117, 1, 20, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(118, 1, 20, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(119, 1, 21, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(120, 1, 21, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(121, 1, 21, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(122, 1, 21, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(123, 1, 21, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(124, 1, 21, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(125, 1, 21, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(126, 1, 35, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(127, 1, 35, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(128, 1, 35, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(129, 1, 35, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(130, 1, 35, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(131, 1, 35, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(132, 1, 35, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(133, 1, 36, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(134, 1, 36, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(135, 1, 36, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(136, 1, 36, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(137, 1, 36, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(138, 1, 36, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(139, 1, 36, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(140, 1, 37, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(141, 1, 37, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(142, 1, 37, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(143, 1, 37, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(144, 1, 37, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(145, 1, 37, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(146, 1, 37, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(147, 1, 22, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(148, 1, 22, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(149, 1, 22, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(150, 1, 22, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(151, 1, 22, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(152, 1, 22, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(153, 1, 22, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(154, 1, 24, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(155, 1, 24, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(156, 1, 24, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(157, 1, 24, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(158, 1, 24, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(159, 1, 24, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(160, 1, 24, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(161, 1, 25, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(162, 1, 25, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(163, 1, 25, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(164, 1, 25, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(165, 1, 25, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(166, 1, 25, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(167, 1, 25, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(168, 1, 38, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(169, 1, 38, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(170, 1, 38, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(171, 1, 38, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(172, 1, 38, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(173, 1, 38, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(174, 1, 38, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(175, 1, 39, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(176, 1, 39, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(177, 1, 39, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(178, 1, 39, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:23'),
(179, 1, 39, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:23'),
(180, 1, 39, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:23'),
(181, 1, 39, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:23'),
(182, 1, 28, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:23'),
(183, 1, 28, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:23'),
(184, 1, 28, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:23'),
(185, 1, 28, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:24'),
(186, 1, 28, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:24'),
(187, 1, 28, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:24'),
(188, 1, 28, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:24'),
(189, 1, 26, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:24'),
(190, 1, 26, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:24'),
(191, 1, 26, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:24'),
(192, 1, 26, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:24'),
(193, 1, 26, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:24'),
(194, 1, 26, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:24'),
(195, 1, 26, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:24'),
(196, 1, 31, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:24'),
(197, 1, 31, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:24'),
(198, 1, 31, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:24'),
(199, 1, 31, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:24'),
(200, 1, 31, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:24'),
(201, 1, 31, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:24'),
(202, 1, 31, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:24'),
(203, 1, 40, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:24'),
(204, 1, 40, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:24'),
(205, 1, 40, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:24'),
(206, 1, 40, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:24'),
(207, 1, 40, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:24'),
(208, 1, 40, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:24'),
(209, 1, 40, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:24'),
(210, 1, 29, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-07 08:36:24'),
(211, 1, 29, 1, 'Research', 2, 'ACTIVE', '2026-04-07 08:36:24'),
(212, 1, 29, 1, 'Academic', 3, 'ACTIVE', '2026-04-07 08:36:24'),
(213, 1, 29, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-07 08:36:24'),
(214, 1, 29, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-07 08:36:24'),
(215, 1, 29, 1, 'Achievements', 6, 'ACTIVE', '2026-04-07 08:36:24'),
(216, 1, 29, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-07 08:36:24'),
(248, 1, 43, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-17 07:25:34'),
(249, 1, 43, 1, 'Research', 2, 'ACTIVE', '2026-04-17 07:25:34'),
(250, 1, 43, 1, 'Academic', 3, 'ACTIVE', '2026-04-17 07:25:34'),
(251, 1, 43, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-17 07:25:34'),
(252, 1, 43, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-17 07:25:34'),
(253, 1, 43, 1, 'Achievements', 6, 'ACTIVE', '2026-04-17 07:25:34'),
(254, 1, 43, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-17 07:25:34'),
(255, 1, 44, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-18 05:45:07'),
(256, 1, 44, 1, 'Research', 2, 'ACTIVE', '2026-04-18 05:45:07'),
(257, 1, 44, 1, 'Academic', 3, 'ACTIVE', '2026-04-18 05:45:07'),
(258, 1, 44, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-18 05:45:07'),
(259, 1, 44, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-18 05:45:07'),
(260, 1, 44, 1, 'Achievements', 6, 'ACTIVE', '2026-04-18 05:45:07'),
(261, 1, 44, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-18 05:45:07'),
(262, 1, 45, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-18 05:48:38'),
(263, 1, 45, 1, 'Research', 2, 'ACTIVE', '2026-04-18 05:48:39'),
(264, 1, 45, 1, 'Academic', 3, 'ACTIVE', '2026-04-18 05:48:39'),
(265, 1, 45, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-18 05:48:40'),
(266, 1, 45, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-18 05:48:40'),
(267, 1, 45, 1, 'Achievements', 6, 'ACTIVE', '2026-04-18 05:48:40'),
(268, 1, 45, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-18 05:48:40'),
(269, 1, 46, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-04-18 05:51:10'),
(270, 1, 46, 1, 'Research', 2, 'ACTIVE', '2026-04-18 05:51:10'),
(271, 1, 46, 1, 'Academic', 3, 'ACTIVE', '2026-04-18 05:51:10'),
(272, 1, 46, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-04-18 05:51:10'),
(273, 1, 46, 1, 'AETCOM', 5, 'ACTIVE', '2026-04-18 05:51:12'),
(274, 1, 46, 1, 'Achievements', 6, 'ACTIVE', '2026-04-18 05:51:12'),
(275, 1, 46, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-04-18 05:51:12'),
(277, 1, 47, 1, 'Orientation Phase', 1, 'ACTIVE', '2026-05-05 10:40:24'),
(278, 1, 47, 1, 'Research', 2, 'ACTIVE', '2026-05-05 10:40:24'),
(279, 1, 47, 1, 'Academic', 3, 'ACTIVE', '2026-05-05 10:40:24'),
(280, 1, 47, 1, 'Clinical & Practical Experience', 4, 'ACTIVE', '2026-05-05 10:40:24'),
(281, 1, 47, 1, 'AETCOM', 5, 'ACTIVE', '2026-05-05 10:40:24'),
(282, 1, 47, 1, 'Achievements', 6, 'ACTIVE', '2026-05-05 10:40:24'),
(283, 1, 47, 1, 'Formative Assessments', 7, 'ACTIVE', '2026-05-05 10:40:24');

-- --------------------------------------------------------

--
-- Table structure for table `log_status_history`
--

CREATE TABLE `log_status_history` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `log_id` int(11) NOT NULL,
  `previous_status` enum('DRAFT','PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT NULL,
  `new_status` enum('DRAFT','PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') NOT NULL,
  `actor_id` int(11) DEFAULT NULL,
  `actor_role` enum('STUDENT','FACULTY','HOD','ACADEMIC_OFFICE','PRINCIPAL','ADMIN') DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `mobile_sessions`
--

CREATE TABLE `mobile_sessions` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `device_label` varchar(100) DEFAULT NULL,
  `platform` enum('ANDROID','IOS') DEFAULT NULL,
  `push_token` varchar(255) DEFAULT NULL,
  `last_active` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `type` enum('INFO','SUCCESS','ALERT','WARNING') DEFAULT 'INFO',
  `user_id` int(11) NOT NULL,
  `recipient_role` enum('STUDENT','FACULTY','HOD','ACADEMIC_OFFICE','PRINCIPAL','ADMIN') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text DEFAULT NULL,
  `category` enum('LOG','AUDIT','SYSTEM','REMINDER') DEFAULT 'SYSTEM',
  `reference_type` varchar(50) DEFAULT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `organization_id`, `type`, `user_id`, `recipient_role`, `title`, `message`, `category`, `reference_type`, `reference_id`, `is_read`, `created_at`) VALUES
(392, 1, 'INFO', 271, 'STUDENT', '', 'Welcome to eLogbook, Dr.Shashi Munjal! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:17:57'),
(393, 1, 'INFO', 272, 'STUDENT', '', 'Welcome to eLogbook, Dr Sadakat Ali! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:18:42'),
(394, 1, 'INFO', 273, 'STUDENT', '', 'Welcome to eLogbook, Dr Harmeet Kaur! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:19:12'),
(395, 1, 'INFO', 274, 'STUDENT', '', 'Welcome to eLogbook, Dr Anshul Kala! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:22:19'),
(396, 1, 'INFO', 275, 'STUDENT', '', 'Welcome to eLogbook, Dr Rana Usmani! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:22:34'),
(397, 1, 'INFO', 276, 'STUDENT', '', 'Welcome to eLogbook, Dr Tariq Masood! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:22:50'),
(398, 1, 'INFO', 277, 'STUDENT', '', 'Welcome to eLogbook, Amit Ingole! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:24:26'),
(399, 1, 'INFO', 278, 'STUDENT', '', 'Welcome to eLogbook, Nikhil Whankhade! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:25:01'),
(400, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr.Shashi Munjal has been assigned as your mentor/guide.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:30:56'),
(401, 1, 'INFO', 271, 'STUDENT', '', 'Student Amit Ingole has been assigned to you for mentorship.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:30:56'),
(402, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr Tariq Masood has been assigned as your Co-Guide 1.', 'SYSTEM', NULL, NULL, 1, '2026-05-08 10:31:44'),
(403, 1, 'INFO', 276, 'STUDENT', '', 'You have been assigned as Co-Guide 1 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-08 10:31:44'),
(404, 1, 'INFO', 279, 'STUDENT', '', 'Welcome to eLogbook, Dr. John Doe! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 09:23:26'),
(405, 1, 'INFO', 280, 'STUDENT', '', 'Welcome to eLogbook, Dr. Sarah Smith! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 09:23:27'),
(406, 1, 'INFO', 281, 'STUDENT', '', 'Welcome to eLogbook, Dr. Alex Titor! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 09:23:27'),
(407, 1, 'INFO', 282, 'STUDENT', '', 'Welcome to eLogbook, Dr. Emily Brown! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 09:23:27'),
(408, 1, 'INFO', 283, 'STUDENT', '', 'Welcome to eLogbook, ayush! Your account as NON_TEACHING has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 09:56:50'),
(409, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr. John Doe has been assigned as your Co-Guide 2.', 'SYSTEM', NULL, NULL, 1, '2026-05-11 11:17:10'),
(410, 1, 'INFO', 279, 'STUDENT', '', 'You have been assigned as Co-Guide 2 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 11:17:10'),
(411, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr. Sarah Smith has been assigned as your Co-Guide 3.', 'SYSTEM', NULL, NULL, 1, '2026-05-11 11:17:26'),
(412, 1, 'INFO', 280, 'STUDENT', '', 'You have been assigned as Co-Guide 3 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 11:17:26'),
(413, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr Rana Usmani has been assigned as your Co-Guide 2.', 'SYSTEM', NULL, NULL, 1, '2026-05-11 11:22:55'),
(414, 1, 'INFO', 275, 'STUDENT', '', 'You have been assigned as Co-Guide 2 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 11:22:56'),
(415, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr Rana Usmani has been assigned as your Co-Guide 2.', 'SYSTEM', NULL, NULL, 1, '2026-05-11 11:25:09'),
(416, 1, 'INFO', 275, 'STUDENT', '', 'You have been assigned as Co-Guide 2 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 11:25:09'),
(417, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr Rana Usmani has been assigned as your Co-Guide 3.', 'SYSTEM', NULL, NULL, 1, '2026-05-11 11:32:45'),
(418, 1, 'INFO', 275, 'STUDENT', '', 'You have been assigned as Co-Guide 3 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 11:32:46'),
(419, 1, 'INFO', 290, 'STUDENT', '', 'Welcome to eLogbook, prathamesh! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 12:00:25'),
(420, 1, 'INFO', 291, 'STUDENT', '', 'Welcome to eLogbook, prathmesh! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 12:02:17'),
(421, 1, 'INFO', 292, 'STUDENT', '', 'Welcome to eLogbook, prathmesh! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-11 12:05:45'),
(422, 1, 'INFO', 300, 'STUDENT', '', 'Welcome to eLogbook, manish! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 1, '2026-05-18 03:45:30'),
(423, 1, 'INFO', 301, 'STUDENT', '', 'Welcome to eLogbook, manish! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-18 04:00:34'),
(424, 1, 'INFO', 302, 'STUDENT', '', 'Welcome to eLogbook, manish! Your account as FACULTY has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-18 04:01:36'),
(425, 1, 'INFO', 303, 'STUDENT', '', 'Welcome to eLogbook, manish! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-18 04:06:17'),
(426, 1, 'INFO', 304, 'STUDENT', '', 'Welcome to eLogbook, manish! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 1, '2026-05-18 04:08:34'),
(427, 1, 'INFO', 306, 'STUDENT', '', 'Welcome to eLogbook, Prathamesh ! Your account as STUDENT has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-18 04:42:17'),
(428, 1, 'INFO', 277, 'STUDENT', '', 'Faculty Dr. Sarah Smith has been assigned as your Co-Guide 2.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:25:14'),
(429, 1, 'INFO', 280, 'STUDENT', '', 'You have been assigned as Co-Guide 2 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:25:14'),
(430, 1, 'INFO', 304, 'STUDENT', '', 'Faculty Dr. John Doe has been assigned as your mentor/guide.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:26'),
(431, 1, 'INFO', 279, 'STUDENT', '', 'Student manish has been assigned to you for mentorship.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:26'),
(432, 1, 'INFO', 304, 'STUDENT', '', 'Faculty Tejas has been assigned as your Co-Guide 1.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:34'),
(433, 1, 'INFO', 308, 'STUDENT', '', 'You have been assigned as Co-Guide 1 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:34'),
(434, 1, 'INFO', 304, 'STUDENT', '', 'Faculty Prathamesh kothar  has been assigned as your Co-Guide 2.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:40'),
(435, 1, 'INFO', 307, 'STUDENT', '', 'You have been assigned as Co-Guide 2 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:40'),
(436, 1, 'INFO', 304, 'STUDENT', '', 'Faculty Dr. Sarah Smith has been assigned as your Co-Guide 3.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:47'),
(437, 1, 'INFO', 280, 'STUDENT', '', 'You have been assigned as Co-Guide 3 for student.', 'SYSTEM', NULL, NULL, 0, '2026-05-19 06:29:47'),
(438, 1, 'INFO', 309, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:01'),
(439, 1, 'INFO', 310, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:01'),
(440, 1, 'INFO', 311, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:01'),
(441, 1, 'INFO', 312, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:01'),
(442, 1, 'INFO', 313, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:49'),
(443, 1, 'INFO', 314, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:49'),
(444, 1, 'INFO', 315, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:49'),
(445, 1, 'INFO', 316, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:26:49'),
(446, 1, 'INFO', 317, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:31:05'),
(447, 1, 'INFO', 318, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:31:05'),
(448, 1, 'INFO', 319, 'STUDENT', '', 'Welcome to eLogbook! Your account has been created.', 'SYSTEM', NULL, NULL, 0, '2026-05-21 04:31:05');

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `university_name` varchar(255) DEFAULT NULL,
  `affiliation` varchar(255) DEFAULT NULL,
  `contact_email` varchar(255) DEFAULT NULL,
  `contact_phone` varchar(50) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `logo_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `logbook_logo_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `organizations`
--

INSERT INTO `organizations` (`id`, `name`, `university_name`, `affiliation`, `contact_email`, `contact_phone`, `address`, `logo_url`, `is_active`, `created_at`, `updated_at`, `logbook_logo_url`) VALUES
(1, 'Shri Guru Ram Rai Institute of Medical & Health Sciences abcd', 'Shri Guru Ram Rai Institute of Medical & Health Sciences ', 'NMC', 'admin@example.com', '+91-0135-6672698', 'Patel Nagar, Dehradun -248001,Uttarakhand, India', '/uploads/logo-1775727503858-49123751.png', 1, '0000-00-00 00:00:00', '2026-05-02 07:14:29', '/uploads/logo-1775727503860-359175880.png');

-- --------------------------------------------------------

--
-- Table structure for table `rotation_posting_logs`
--

CREATE TABLE `rotation_posting_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `rotation_department` varchar(255) NOT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rotation_posting_logs`
--

INSERT INTO `rotation_posting_logs` (`id`, `student_id`, `activity_id`, `section_id`, `start_date`, `end_date`, `rotation_department`, `moderator_id`, `status`, `created_at`, `updated_at`, `faculty_remarks`, `approval_date`) VALUES
(3, 277, 22, 6, '2026-05-09 00:00:00', '2026-05-09 00:00:00', 'Dentistry', 275, 'APPROVED', '2026-05-09 10:56:13', '2026-05-09 11:37:12', NULL, NULL),
(4, 277, 22, 6, '2026-05-11 00:00:00', '2026-05-11 00:00:00', 'Emergency Medicine', NULL, 'PENDING_FACULTY', '2026-05-11 12:56:09', '2026-05-12 05:43:53', NULL, NULL),
(6, 304, 22, 6, '2026-05-17 00:00:00', '2026-05-19 00:00:00', 'Emergency Medicine', 275, 'PENDING_FACULTY', '2026-05-19 06:04:30', '2026-05-21 04:52:21', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `seminar_logs`
--

CREATE TABLE `seminar_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `presented_attended` enum('Presented','Attended') NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `moderator_id` int(11) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `seminar_logs`
--

INSERT INTO `seminar_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `presented_attended`, `certificate_path`, `moderator_id`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(2, 277, 12, '2026-05-09', '14:23:00', 'Heart ', 'Presented', NULL, 275, 'APPROVED', 'OK', '2026-05-09 14:25:45', '2026-05-09 08:54:29', '2026-05-09 08:55:45'),
(4, 277, 12, '2026-05-11', '18:31:00', 'jtjtj', 'Attended', NULL, NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-11 13:02:10', '2026-05-12 05:43:53'),
(5, 277, 12, '2026-05-15', '17:26:00', 'cvbvcb', 'Attended', NULL, 273, 'PENDING_FACULTY', NULL, NULL, '2026-05-15 11:56:54', '2026-05-15 11:56:54'),
(6, 277, 12, '2026-05-15', '17:26:00', 'cvbb', 'Presented', NULL, 273, 'PENDING_FACULTY', NULL, NULL, '2026-05-15 11:57:10', '2026-05-15 11:57:10'),
(7, 277, 12, '2026-05-16', '10:04:00', 'pppppppp', 'Presented', NULL, 273, 'PENDING_FACULTY', NULL, NULL, '2026-05-16 04:37:55', '2026-05-16 04:37:55'),
(8, 304, 12, '2026-05-19', '09:32:00', 's1', 'Presented', NULL, 308, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:03:17', '2026-05-19 05:22:33'),
(9, 304, 12, '2026-05-19', '09:38:00', 'S2', 'Presented', NULL, 271, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:08:23', '2026-05-19 04:08:23'),
(10, 304, 12, '2026-05-19', '10:50:00', 'Abcd', 'Presented', NULL, 308, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 05:21:52', '2026-05-19 05:21:52');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `faculty_id` int(11) DEFAULT NULL,
  `co_guide_id` int(11) DEFAULT NULL,
  `co_guide_id_2` int(11) DEFAULT NULL,
  `co_guide_id_3` int(11) DEFAULT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  `batch` int(11) DEFAULT NULL,
  `payment` enum('paid','unpaid') DEFAULT 'unpaid',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `department_id` int(11) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `mbbs_year_of_passing` varchar(10) DEFAULT NULL,
  `mbbs_college` varchar(255) DEFAULT NULL,
  `mbbs_university` varchar(255) DEFAULT NULL,
  `medical_registration_no` varchar(100) DEFAULT NULL,
  `medical_council_name` varchar(255) DEFAULT NULL,
  `medical_registration_date` date DEFAULT NULL,
  `permanent_address` text DEFAULT NULL,
  `mobile_no` varchar(20) DEFAULT NULL,
  `date_of_joining_pg` date DEFAULT NULL,
  `expected_end_date_pg` date DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `organization_id`, `user_id`, `faculty_id`, `co_guide_id`, `co_guide_id_2`, `co_guide_id_3`, `student_id`, `batch`, `payment`, `created_at`, `updated_at`, `department_id`, `date_of_birth`, `mbbs_year_of_passing`, `mbbs_college`, `mbbs_university`, `medical_registration_no`, `medical_council_name`, `medical_registration_date`, `permanent_address`, `mobile_no`, `date_of_joining_pg`, `expected_end_date_pg`, `profile_photo`) VALUES
(95, 1, 277, 271, 276, NULL, 275, NULL, 5, 'unpaid', '2026-05-08 10:24:25', '2026-06-05 07:24:01', 6, '2002-07-09', '2026', 'SGRRI', 'SGRRI', 'MMC-1234', 'Medical', '2031-07-23', 'Amravati', '4454465465', '2026-01-29', '2026-05-06', '/uploads/5df326d8b8bb527151010246ec4c015a'),
(96, 1, 278, NULL, NULL, NULL, NULL, NULL, 5, 'unpaid', '2026-05-08 10:24:59', '2026-05-11 10:04:56', 23, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(115, 1, 304, NULL, 308, 307, NULL, NULL, 5, 'unpaid', '2026-05-18 04:08:34', '2026-05-21 04:25:51', 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `student_attendance`
--

CREATE TABLE `student_attendance` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `faculty_id` int(11) NOT NULL,
  `academic_year` enum('First Year','Second Year','Third Year','Fourth Year','Internship') NOT NULL,
  `total_classes` int(11) NOT NULL,
  `attended_classes` int(11) NOT NULL,
  `attendance_percentage` decimal(5,2) GENERATED ALWAYS AS (if(`total_classes` > 0,`attended_classes` / `total_classes` * 100,0)) STORED,
  `month_year` varchar(20) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_leaves`
--

CREATE TABLE `student_leaves` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `semester` varchar(5) NOT NULL,
  `month` varchar(15) NOT NULL,
  `cl_count` int(11) DEFAULT 0,
  `day_off_count` int(11) DEFAULT 0,
  `sl_count` int(11) DEFAULT 0,
  `guide_id` int(11) DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_marks`
--

CREATE TABLE `student_marks` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `faculty_id` int(11) NOT NULL,
  `academic_year` enum('First Year','Second Year','Third Year','Fourth Year','Internship') NOT NULL,
  `subject` varchar(255) NOT NULL,
  `marks_obtained` decimal(5,2) NOT NULL,
  `total_mark` decimal(5,2) NOT NULL DEFAULT 0.00,
  `exam_type` varchar(50) NOT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `teaching_activity_logs`
--

CREATE TABLE `teaching_activity_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `topic` varchar(500) NOT NULL,
  `attended_by` varchar(255) DEFAULT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `teaching_activity_logs`
--

INSERT INTO `teaching_activity_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `topic`, `attended_by`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(3, 277, 499, '2026-05-09', '15:36:00', 'Mian', 'parents / Relatives', NULL, 'APPROVED', 'done', '2026-05-09 15:56:54', '2026-05-09 10:24:47', '2026-05-09 10:26:54'),
(5, 304, 499, '2026-05-19', '10:20:00', 'A1', 'Others', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:51:14', '2026-05-19 04:51:14'),
(6, 304, 499, '2026-05-19', '10:21:00', 'a2', 'more', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 04:51:39', '2026-05-19 04:51:39'),
(7, 304, 499, '2026-05-19', '10:34:00', 'A1', 'Many', NULL, 'PENDING_FACULTY', NULL, NULL, '2026-05-19 05:04:40', '2026-05-19 05:04:40');

-- --------------------------------------------------------

--
-- Table structure for table `terminal_exam_logs`
--

CREATE TABLE `terminal_exam_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `exam_number` int(11) NOT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `terminal_exam_logs`
--

INSERT INTO `terminal_exam_logs` (`id`, `student_id`, `activity_id`, `section_id`, `date`, `exam_number`, `file_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(4, 277, 1053, NULL, '2026-05-08', 3, '/uploads/TE_Amit_Ingole_277_1780471602586.pdf', 'PENDING_FACULTY', NULL, NULL, '2026-05-09 12:52:04', '2026-06-03 07:26:42');

-- --------------------------------------------------------

--
-- Table structure for table `thesis_entries`
--

CREATE TABLE `thesis_entries` (
  `id` int(11) NOT NULL,
  `thesis_topic_id` int(11) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `detail_of_discussion` text NOT NULL,
  `status` enum('DRAFT','PENDING_FACULTY','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `thesis_entries`
--

INSERT INTO `thesis_entries` (`id`, `thesis_topic_id`, `start_date`, `end_date`, `detail_of_discussion`, `status`, `faculty_remarks`, `created_at`, `updated_at`) VALUES
(1, 2, '2026-05-08', '2026-05-08', 'Protocol Submission', 'APPROVED', NULL, '2026-05-08 12:58:15', '2026-05-09 07:05:41'),
(2, 2, '2026-05-09', '2026-05-09', 'Data Analysis', 'APPROVED', NULL, '2026-05-09 07:06:22', '2026-05-09 07:22:19'),
(3, 2, '2026-05-08', '2026-05-08', 'Under Research', 'APPROVED', 'very good', '2026-05-09 07:31:51', '2026-05-09 07:43:29'),
(4, 2, '2026-05-12', '2026-05-12', 'Under Research', 'PENDING_FACULTY', NULL, '2026-05-12 07:13:42', '2026-05-12 07:13:42'),
(5, 2, '2026-05-14', '2026-05-14', 'Ethical Committee Approval', 'PENDING_FACULTY', NULL, '2026-05-15 11:55:44', '2026-06-02 04:53:09'),
(6, 3, '2026-05-18', '2026-05-18', 'Protocol Submission', 'APPROVED', NULL, '2026-05-18 05:06:43', '2026-05-18 06:50:31'),
(8, 3, '2026-05-16', '2026-05-18', 'Data Collection', 'PENDING_FACULTY', NULL, '2026-05-18 06:53:24', '2026-05-19 03:12:52'),
(9, 3, '2026-05-01', '2026-05-13', 'Data Analysis', 'PENDING_FACULTY', NULL, '2026-05-19 05:18:39', '2026-05-19 05:18:39'),
(10, 2, '2026-07-04', '2026-04-27', 'Under Research', 'PENDING_FACULTY', NULL, '2026-06-04 05:30:59', '2026-06-04 05:30:59');

-- --------------------------------------------------------

--
-- Table structure for table `thesis_topics`
--

CREATE TABLE `thesis_topics` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `main_topic` varchar(255) NOT NULL,
  `status` enum('PENDING_FACULTY','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT current_timestamp(),
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `thesis_topics`
--

INSERT INTO `thesis_topics` (`id`, `student_id`, `main_topic`, `status`, `faculty_remarks`, `submitted_at`, `approved_at`, `created_at`, `updated_at`) VALUES
(2, 277, 'Medical system', 'APPROVED', NULL, '2026-05-08 10:32:54', '2026-05-08 12:55:53', '2026-05-08 10:32:54', '2026-05-08 12:55:53'),
(3, 304, 'Medical ', 'APPROVED', NULL, '2026-05-18 04:17:35', '2026-05-18 05:05:13', '2026-05-18 04:17:35', '2026-05-18 05:05:13');

-- --------------------------------------------------------

--
-- Table structure for table `trainee_feedback`
--

CREATE TABLE `trainee_feedback` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `years_using` varchar(50) DEFAULT NULL,
  `useful_score` int(11) DEFAULT NULL,
  `user_friendly_score` int(11) DEFAULT NULL,
  `problem_1` text DEFAULT NULL,
  `problem_2` text DEFAULT NULL,
  `problem_3` text DEFAULT NULL,
  `comments` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `organization_id` int(11) NOT NULL DEFAULT 1,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('STUDENT','FACULTY','HOD','ADMIN','NON_TEACHING') NOT NULL,
  `status` enum('ACTIVE','INVITED','SUSPENDED','INACTIVE','DELETED') DEFAULT 'ACTIVE',
  `is_password_changed` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `organization_id`, `name`, `email`, `password`, `role`, `status`, `is_password_changed`, `created_at`) VALUES
(5, 1, 'Admin', 'admin@example.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'ADMIN', 'ACTIVE', 1, '2026-01-12 12:29:33'),
(271, 1, 'Dr.Shashi Munjal', 'shashi123@gmail.com', '$2b$10$qt3o8sY8c5MiaT8kyGlmHORWwMCVstZQZbc8mfOHkDRijhNVFJIIm', 'HOD', 'ACTIVE', 1, '2026-05-08 10:17:55'),
(272, 1, 'Dr Sadakat Ali', 'sadakat123@gmail.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'FACULTY', 'ACTIVE', 0, '2026-05-08 10:18:39'),
(273, 1, 'Dr Harmeet Kaur', 'harmeet123@gmail.com', '$2b$10$CcymsPwW7f/TzEVLsLKG9ex0CxxOo0fKa46fWbKrMSxbDomz7RsbG', 'FACULTY', 'ACTIVE', 1, '2026-05-08 10:19:10'),
(274, 1, 'Dr Anshul Kala', 'anshul123@gmail.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'FACULTY', 'ACTIVE', 0, '2026-05-08 10:22:15'),
(275, 1, 'Dr Rana Usmani', 'rana123@gmail.com', '$2b$10$9GOaDdI8d.zrKRee6l6AKODn4w6ED86BPfLNLJH8y/utX9b1hL3.y', 'FACULTY', 'ACTIVE', 1, '2026-05-08 10:22:33'),
(276, 1, 'Dr Tariq Masood', 'tariq123@gmail.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'HOD', 'ACTIVE', 0, '2026-05-08 10:22:47'),
(277, 1, 'Amit Ingole', 'amit@gmail.com', '$2b$10$gNBzn.3RSItOu3MxOMZVVefxlKi2ozVVrBt3Mlh9SN5SnNosC0j7K', 'STUDENT', 'ACTIVE', 1, '2026-05-08 10:24:25'),
(278, 1, 'Nikhil Whankhade', 'nikhil@gmail.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'STUDENT', 'ACTIVE', 0, '2026-05-08 10:24:59'),
(283, 1, 'ayush', 'ayush@gmail.com', '$2b$10$rcDvKkVwaobY7a9N2mlDreMzr5h3R3L2dlKLZvZ0tNh7tPwnCgxPG', 'NON_TEACHING', 'ACTIVE', 0, '2026-05-11 09:56:48'),
(304, 1, 'manish', 'manish@gmail.com', '$2b$10$iuylXkLD9VIIx8O0yJbpiuEDjQtZlt/Q3Eo6OO8IsmEBHDEN4qxmK', 'STUDENT', 'ACTIVE', 1, '2026-05-18 04:08:30'),
(307, 1, 'Prathamesh kothar ', 'kotharprathamesh@gmail.com', '$2b$10$5YdBPs5PJSM9bzcQN.iKNOp.SLQvJvH9s7280xe4am/E3uwzmiaoS', 'FACULTY', 'ACTIVE', 1, '2026-05-19 03:55:05'),
(308, 1, 'Tejas', 'tejasbhatkar090603@gmail.com', '$2b$10$Ul6O2FHJfrEBPPtBPaPc6eZ8MjM0DYRpqAkMg57eLuv/BDGBXEFR6', 'FACULTY', 'ACTIVE', 1, '2026-05-19 05:21:41'),
(317, 1, 'Dr. John Doe', 'john.doe@example.com', '$2b$08$WbU1/Rrn59RCzrITPVh1COlorJXxLcHUi3/ucLv1lMua1Lyu7FTKS', 'FACULTY', 'ACTIVE', 0, '2026-05-21 04:31:05'),
(318, 1, 'Dr. Sarah Smith', 'sarah.smith@example.com', '$2b$08$Jp6Cm/mf4XCMVASVFJ1wner02ZzMkUmr7bQAbAD4NPsvoTh5VNAWe', 'HOD', 'ACTIVE', 0, '2026-05-21 04:31:05'),
(319, 1, 'Dr. Emily Brown', 'emily.brown@example.com', '$2b$08$LUP2AdR/IEv.cL4zl1bKYe1DtaVcismpK8fBUI6hWlBOzRowO9YC6', 'FACULTY', 'ACTIVE', 0, '2026-05-21 04:31:05');

-- --------------------------------------------------------

--
-- Table structure for table `workshop_logs`
--

CREATE TABLE `workshop_logs` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `activity_id` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `workshop_type` varchar(255) NOT NULL,
  `topic` varchar(500) NOT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  `status` enum('PENDING_FACULTY','PENDING_HOD','APPROVED','REJECTED') DEFAULT 'PENDING_FACULTY',
  `faculty_remarks` text DEFAULT NULL,
  `approval_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `workshop_logs`
--

INSERT INTO `workshop_logs` (`id`, `student_id`, `activity_id`, `date`, `time`, `workshop_type`, `topic`, `certificate_path`, `status`, `faculty_remarks`, `approval_date`, `created_at`, `updated_at`) VALUES
(4, 277, 502, '2026-05-08', '17:29:55', 'BLS / ACLS (Basic Life Support, Advanced Cardiac Life Support)', 'ghgfhgh', '/uploads/BCBR_Amit_Ingole_277_1778241595501.png', 'APPROVED', 'more good', '2026-05-09 14:05:56', '2026-05-08 11:59:55', '2026-05-09 08:35:56');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `aetcom_logs`
--
ALTER TABLE `aetcom_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `aetcom_skills_logs`
--
ALTER TABLE `aetcom_skills_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `log_id` (`log_id`);

--
-- Indexes for table `alumni`
--
ALTER TABLE `alumni`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`);

--
-- Indexes for table `audit_trails`
--
ALTER TABLE `audit_trails`
  ADD PRIMARY KEY (`id`),
  ADD KEY `actor_id` (`actor_id`),
  ADD KEY `organization_id` (`organization_id`);

--
-- Indexes for table `batches`
--
ALTER TABLE `batches`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `bcbr_logs`
--
ALTER TABLE `bcbr_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`);

--
-- Indexes for table `case_presentation_logs`
--
ALTER TABLE `case_presentation_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `clinical_activity_logs`
--
ALTER TABLE `clinical_activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`),
  ADD KEY `fk_clinical_activity_logs_activity_id` (`activity_id`),
  ADD KEY `fk_clinical_activity_logs_section_id` (`section_id`);

--
-- Indexes for table `cme_logs`
--
ALTER TABLE `cme_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`);

--
-- Indexes for table `competencies`
--
ALTER TABLE `competencies`
  ADD PRIMARY KEY (`id`),
  ADD KEY `department_id` (`department_id`);

--
-- Indexes for table `curricular_achievements`
--
ALTER TABLE `curricular_achievements`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `departmental_meeting_logs`
--
ALTER TABLE `departmental_meeting_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_department_org` (`organization_id`,`name`),
  ADD UNIQUE KEY `uniq_department_code` (`organization_id`,`code`),
  ADD KEY `hod_id` (`hod_id`);

--
-- Indexes for table `drp_logs`
--
ALTER TABLE `drp_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `fk_drp_logs_activity_id` (`activity_id`),
  ADD KEY `fk_drp_logs_section_id` (`section_id`);

--
-- Indexes for table `extracurricular_achievements`
--
ALTER TABLE `extracurricular_achievements`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `faculty`
--
ALTER TABLE `faculty`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_faculty_user` (`user_id`),
  ADD KEY `idx_faculty_org` (`organization_id`),
  ADD KEY `idx_faculty_admin` (`admin_id`),
  ADD KEY `idx_faculty_dept` (`department_id`),
  ADD KEY `idx_faculty_user` (`user_id`);

--
-- Indexes for table `field_work_logs`
--
ALTER TABLE `field_work_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`),
  ADD KEY `fk_field_work_logs_activity_id` (`activity_id`),
  ADD KEY `fk_field_work_logs_section_id` (`section_id`);

--
-- Indexes for table `formative_assessment_logs`
--
ALTER TABLE `formative_assessment_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `group_discussion_logs`
--
ALTER TABLE `group_discussion_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `guest_lecture_logs`
--
ALTER TABLE `guest_lecture_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`);

--
-- Indexes for table `health_camp_logs`
--
ALTER TABLE `health_camp_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `fk_health_camp_logs_activity_id` (`activity_id`),
  ADD KEY `fk_health_camp_logs_section_id` (`section_id`);

--
-- Indexes for table `hod`
--
ALTER TABLE `hod`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_hod_org` (`organization_id`),
  ADD KEY `idx_hod_dept` (`department_id`),
  ADD KEY `idx_hod_user` (`user_id`);

--
-- Indexes for table `journal_club_logs`
--
ALTER TABLE `journal_club_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `lab_activity_logs`
--
ALTER TABLE `lab_activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`),
  ADD KEY `fk_lab_activity_logs_activity_id` (`activity_id`),
  ADD KEY `fk_lab_activity_logs_section_id` (`section_id`);

--
-- Indexes for table `lecture_attend_logs`
--
ALTER TABLE `lecture_attend_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `fk_lecture_attend_logs_activity_id` (`activity_id`);

--
-- Indexes for table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `faculty_id` (`faculty_id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `fk_logs_dept` (`department_id`),
  ADD KEY `fk_logs_subject` (`subject_id`),
  ADD KEY `fk_logs_competency` (`competency_id`),
  ADD KEY `fk_logs_activity_id` (`activity_id`),
  ADD KEY `fk_logs_section_id` (`section_id`);

--
-- Indexes for table `log_activities`
--
ALTER TABLE `log_activities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_activity_section` (`section_id`),
  ADD KEY `idx_activity_competency` (`competency_id`);

--
-- Indexes for table `log_evidences`
--
ALTER TABLE `log_evidences`
  ADD PRIMARY KEY (`id`),
  ADD KEY `uploaded_by` (`uploaded_by`),
  ADD KEY `idx_log_evidence_log` (`log_id`);

--
-- Indexes for table `log_sections`
--
ALTER TABLE `log_sections`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_log_sections_org` (`organization_id`);

--
-- Indexes for table `log_status_history`
--
ALTER TABLE `log_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `idx_status_log` (`log_id`),
  ADD KEY `idx_status_actor` (`actor_id`);

--
-- Indexes for table `mobile_sessions`
--
ALTER TABLE `mobile_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_user_device` (`user_id`,`device_label`),
  ADD KEY `organization_id` (`organization_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `idx_notifications_recipient` (`user_id`,`is_read`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `rotation_posting_logs`
--
ALTER TABLE `rotation_posting_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `moderator_id` (`moderator_id`),
  ADD KEY `fk_rotation_posting_logs_activity_id` (`activity_id`),
  ADD KEY `fk_rotation_posting_logs_section_id` (`section_id`);

--
-- Indexes for table `seminar_logs`
--
ALTER TABLE `seminar_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`),
  ADD KEY `moderator_id` (`moderator_id`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_students_user` (`user_id`),
  ADD KEY `idx_students_org` (`organization_id`),
  ADD KEY `idx_students_faculty` (`faculty_id`),
  ADD KEY `idx_student_dept` (`department_id`),
  ADD KEY `fk_students_coguide` (`co_guide_id`),
  ADD KEY `fk_students_batch` (`batch`),
  ADD KEY `fk_students_co_guide_id_2` (`co_guide_id_2`),
  ADD KEY `fk_students_co_guide_id_3` (`co_guide_id_3`);

--
-- Indexes for table `student_attendance`
--
ALTER TABLE `student_attendance`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `idx_attendance_student` (`student_id`),
  ADD KEY `idx_attendance_faculty` (`faculty_id`);

--
-- Indexes for table `student_leaves`
--
ALTER TABLE `student_leaves`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_sem_month` (`student_id`,`semester`,`month`);

--
-- Indexes for table `student_marks`
--
ALTER TABLE `student_marks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `idx_marks_student` (`student_id`),
  ADD KEY `idx_marks_faculty` (`faculty_id`);

--
-- Indexes for table `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `department_id` (`department_id`);

--
-- Indexes for table `teaching_activity_logs`
--
ALTER TABLE `teaching_activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`);

--
-- Indexes for table `terminal_exam_logs`
--
ALTER TABLE `terminal_exam_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `thesis_entries`
--
ALTER TABLE `thesis_entries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_thesis_entry_topic` (`thesis_topic_id`),
  ADD KEY `idx_thesis_entry_status` (`status`);

--
-- Indexes for table `thesis_topics`
--
ALTER TABLE `thesis_topics`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_thesis_topic_student` (`student_id`),
  ADD KEY `idx_thesis_topic_status` (`status`);

--
-- Indexes for table `trainee_feedback`
--
ALTER TABLE `trainee_feedback`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_feedback` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_users_org` (`organization_id`);

--
-- Indexes for table `workshop_logs`
--
ALTER TABLE `workshop_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `activity_id` (`activity_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `aetcom_logs`
--
ALTER TABLE `aetcom_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `aetcom_skills_logs`
--
ALTER TABLE `aetcom_skills_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=422;

--
-- AUTO_INCREMENT for table `alumni`
--
ALTER TABLE `alumni`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `audit_trails`
--
ALTER TABLE `audit_trails`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=918;

--
-- AUTO_INCREMENT for table `batches`
--
ALTER TABLE `batches`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `bcbr_logs`
--
ALTER TABLE `bcbr_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `case_presentation_logs`
--
ALTER TABLE `case_presentation_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `clinical_activity_logs`
--
ALTER TABLE `clinical_activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `cme_logs`
--
ALTER TABLE `cme_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `competencies`
--
ALTER TABLE `competencies`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `curricular_achievements`
--
ALTER TABLE `curricular_achievements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `departmental_meeting_logs`
--
ALTER TABLE `departmental_meeting_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT for table `drp_logs`
--
ALTER TABLE `drp_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `extracurricular_achievements`
--
ALTER TABLE `extracurricular_achievements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `faculty`
--
ALTER TABLE `faculty`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=144;

--
-- AUTO_INCREMENT for table `field_work_logs`
--
ALTER TABLE `field_work_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `formative_assessment_logs`
--
ALTER TABLE `formative_assessment_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `group_discussion_logs`
--
ALTER TABLE `group_discussion_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `guest_lecture_logs`
--
ALTER TABLE `guest_lecture_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `health_camp_logs`
--
ALTER TABLE `health_camp_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `hod`
--
ALTER TABLE `hod`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `journal_club_logs`
--
ALTER TABLE `journal_club_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `lab_activity_logs`
--
ALTER TABLE `lab_activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `lecture_attend_logs`
--
ALTER TABLE `lecture_attend_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `logs`
--
ALTER TABLE `logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=272;

--
-- AUTO_INCREMENT for table `log_activities`
--
ALTER TABLE `log_activities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1088;

--
-- AUTO_INCREMENT for table `log_evidences`
--
ALTER TABLE `log_evidences`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `log_sections`
--
ALTER TABLE `log_sections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=284;

--
-- AUTO_INCREMENT for table `log_status_history`
--
ALTER TABLE `log_status_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mobile_sessions`
--
ALTER TABLE `mobile_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=449;

--
-- AUTO_INCREMENT for table `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `rotation_posting_logs`
--
ALTER TABLE `rotation_posting_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `seminar_logs`
--
ALTER TABLE `seminar_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=123;

--
-- AUTO_INCREMENT for table `student_attendance`
--
ALTER TABLE `student_attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `student_leaves`
--
ALTER TABLE `student_leaves`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_marks`
--
ALTER TABLE `student_marks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `teaching_activity_logs`
--
ALTER TABLE `teaching_activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `terminal_exam_logs`
--
ALTER TABLE `terminal_exam_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `thesis_entries`
--
ALTER TABLE `thesis_entries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `thesis_topics`
--
ALTER TABLE `thesis_topics`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `trainee_feedback`
--
ALTER TABLE `trainee_feedback`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=320;

--
-- AUTO_INCREMENT for table `workshop_logs`
--
ALTER TABLE `workshop_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `aetcom_skills_logs`
--
ALTER TABLE `aetcom_skills_logs`
  ADD CONSTRAINT `aetcom_skills_logs_ibfk_1` FOREIGN KEY (`log_id`) REFERENCES `logs` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `alumni`
--
ALTER TABLE `alumni`
  ADD CONSTRAINT `alumni_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `bcbr_logs`
--
ALTER TABLE `bcbr_logs`
  ADD CONSTRAINT `fk_bcbr_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_bcbr_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `case_presentation_logs`
--
ALTER TABLE `case_presentation_logs`
  ADD CONSTRAINT `fk_case_presentation_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_case_presentation_logs_moderator_id` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_case_presentation_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `clinical_activity_logs`
--
ALTER TABLE `clinical_activity_logs`
  ADD CONSTRAINT `clinical_activity_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `clinical_activity_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_clinical_activity_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_clinical_activity_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `cme_logs`
--
ALTER TABLE `cme_logs`
  ADD CONSTRAINT `fk_cme_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_cme_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `competencies`
--
ALTER TABLE `competencies`
  ADD CONSTRAINT `competencies_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `departmental_meeting_logs`
--
ALTER TABLE `departmental_meeting_logs`
  ADD CONSTRAINT `departmental_meeting_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `departmental_meeting_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `fk_departments_hod` FOREIGN KEY (`hod_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_departments_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `drp_logs`
--
ALTER TABLE `drp_logs`
  ADD CONSTRAINT `drp_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_drp_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_drp_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `faculty`
--
ALTER TABLE `faculty`
  ADD CONSTRAINT `faculty_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `faculty_ibfk_2` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `faculty_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `faculty_ibfk_4` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `field_work_logs`
--
ALTER TABLE `field_work_logs`
  ADD CONSTRAINT `field_work_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `field_work_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_field_work_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_field_work_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `formative_assessment_logs`
--
ALTER TABLE `formative_assessment_logs`
  ADD CONSTRAINT `formative_assessment_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `formative_assessment_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `group_discussion_logs`
--
ALTER TABLE `group_discussion_logs`
  ADD CONSTRAINT `fk_group_discussion_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_group_discussion_logs_moderator_id` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_group_discussion_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `guest_lecture_logs`
--
ALTER TABLE `guest_lecture_logs`
  ADD CONSTRAINT `fk_guest_lecture_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_guest_lecture_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `health_camp_logs`
--
ALTER TABLE `health_camp_logs`
  ADD CONSTRAINT `fk_health_camp_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_health_camp_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `health_camp_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `hod`
--
ALTER TABLE `hod`
  ADD CONSTRAINT `hod_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `hod_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `hod_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `journal_club_logs`
--
ALTER TABLE `journal_club_logs`
  ADD CONSTRAINT `fk_journal_club_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_journal_club_logs_moderator_id` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_journal_club_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lab_activity_logs`
--
ALTER TABLE `lab_activity_logs`
  ADD CONSTRAINT `fk_lab_activity_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_lab_activity_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `lab_activity_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `lab_activity_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `lecture_attend_logs`
--
ALTER TABLE `lecture_attend_logs`
  ADD CONSTRAINT `fk_lecture_attend_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `lecture_attend_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `logs`
--
ALTER TABLE `logs`
  ADD CONSTRAINT `fk_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_logs_competency` FOREIGN KEY (`competency_id`) REFERENCES `competencies` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_logs_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_logs_faculty_id` FOREIGN KEY (`faculty_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_logs_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `log_sections`
--
ALTER TABLE `log_sections`
  ADD CONSTRAINT `fk_log_sections_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rotation_posting_logs`
--
ALTER TABLE `rotation_posting_logs`
  ADD CONSTRAINT `fk_rotation_posting_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_rotation_posting_logs_section_id` FOREIGN KEY (`section_id`) REFERENCES `log_sections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `rotation_posting_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `rotation_posting_logs_ibfk_2` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `seminar_logs`
--
ALTER TABLE `seminar_logs`
  ADD CONSTRAINT `fk_seminar_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_seminar_logs_moderator_id` FOREIGN KEY (`moderator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_seminar_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_students_batch` FOREIGN KEY (`batch`) REFERENCES `batches` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_students_co_guide_id_2` FOREIGN KEY (`co_guide_id_2`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_students_co_guide_id_3` FOREIGN KEY (`co_guide_id_3`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_students_coguide` FOREIGN KEY (`co_guide_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_students_faculty` FOREIGN KEY (`faculty_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_students_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `students_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `subjects`
--
ALTER TABLE `subjects`
  ADD CONSTRAINT `subjects_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teaching_activity_logs`
--
ALTER TABLE `teaching_activity_logs`
  ADD CONSTRAINT `fk_teaching_activity_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_teaching_activity_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `terminal_exam_logs`
--
ALTER TABLE `terminal_exam_logs`
  ADD CONSTRAINT `terminal_exam_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `thesis_entries`
--
ALTER TABLE `thesis_entries`
  ADD CONSTRAINT `thesis_entries_ibfk_1` FOREIGN KEY (`thesis_topic_id`) REFERENCES `thesis_topics` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `thesis_topics`
--
ALTER TABLE `thesis_topics`
  ADD CONSTRAINT `thesis_topics_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `trainee_feedback`
--
ALTER TABLE `trainee_feedback`
  ADD CONSTRAINT `trainee_feedback_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `workshop_logs`
--
ALTER TABLE `workshop_logs`
  ADD CONSTRAINT `fk_workshop_logs_activity_id` FOREIGN KEY (`activity_id`) REFERENCES `log_activities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_workshop_logs_student_id` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
