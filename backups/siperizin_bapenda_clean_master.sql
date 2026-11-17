--
-- PostgreSQL database dump
--

\restrict w14Z3LApJ52QjcOQue38oC53yVIw0PAjXRpjbO3uIrx62AL2Tw7N5vFEKOClI3a

-- Dumped from database version 16.16 (Homebrew)
-- Dumped by pg_dump version 16.16 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: approval_steps; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.approval_steps (
    id text NOT NULL,
    "workflowId" text NOT NULL,
    "stepOrder" integer NOT NULL,
    "roleCode" text NOT NULL,
    title text NOT NULL,
    "isFinal" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.approval_steps OWNER TO muhammadandriansyah;

--
-- Name: approval_workflows; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.approval_workflows (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.approval_workflows OWNER TO muhammadandriansyah;

--
-- Name: approvals; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.approvals (
    id text NOT NULL,
    "letterRequestId" text NOT NULL,
    "approverId" text NOT NULL,
    "stepOrder" integer NOT NULL,
    "roleCode" text NOT NULL,
    status text NOT NULL,
    notes text,
    "signatureHash" text,
    "ipAddress" text,
    "signedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.approvals OWNER TO muhammadandriansyah;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.audit_logs (
    id text NOT NULL,
    "userId" text,
    "employeeId" text,
    action text NOT NULL,
    entity text NOT NULL,
    "entityId" text,
    details text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO muhammadandriansyah;

--
-- Name: departments; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.departments (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    "headNip" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.departments OWNER TO muhammadandriansyah;

--
-- Name: digital_signatures; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.digital_signatures (
    id text NOT NULL,
    "employeeId" text NOT NULL,
    "certificateNumber" text NOT NULL,
    issuer text DEFAULT 'Balai Sertifikasi Elektronik (BSrE) - BSSN / BAPENDA Lampung'::text NOT NULL,
    "passphraseHash" text,
    "signatureImage" text,
    "qrStampTemplate" text,
    "validFrom" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "validUntil" timestamp(3) without time zone NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.digital_signatures OWNER TO muhammadandriansyah;

--
-- Name: document_verifications; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.document_verifications (
    id text NOT NULL,
    "documentId" text NOT NULL,
    "verificationCode" text NOT NULL,
    "verificationUrl" text NOT NULL,
    "qrCodeDataUrl" text NOT NULL,
    "verifiedCount" integer DEFAULT 0 NOT NULL,
    "lastVerifiedAt" timestamp(3) without time zone,
    "lastVerifierIp" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.document_verifications OWNER TO muhammadandriansyah;

--
-- Name: employees; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.employees (
    id text NOT NULL,
    nip text NOT NULL,
    name text NOT NULL,
    gender text DEFAULT 'L'::text NOT NULL,
    rank text NOT NULL,
    "position" text NOT NULL,
    phone text,
    email text,
    "departmentId" text,
    "roomId" text,
    "userId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.employees OWNER TO muhammadandriansyah;

--
-- Name: letter_documents; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.letter_documents (
    id text NOT NULL,
    "letterRequestId" text NOT NULL,
    "documentNumber" text NOT NULL,
    "issueDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "pdfPath" text,
    "documentHash" text NOT NULL,
    status text DEFAULT 'ISSUED'::text NOT NULL,
    "generatedByNip" text,
    "generatedByName" text,
    "downloadCount" integer DEFAULT 0 NOT NULL,
    "lastDownloadedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.letter_documents OWNER TO muhammadandriansyah;

--
-- Name: letter_requests; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.letter_requests (
    id text NOT NULL,
    "requestNumber" text NOT NULL,
    "employeeId" text NOT NULL,
    "letterTypeId" text NOT NULL,
    "workflowId" text NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone NOT NULL,
    "durationDays" integer NOT NULL,
    reason text NOT NULL,
    destination text,
    "activityName" text,
    "attachmentUrl" text,
    "attachmentName" text,
    status text DEFAULT 'MENUNGGU_KEPALA_RUANGAN'::text NOT NULL,
    "currentStep" integer DEFAULT 1 NOT NULL,
    "rejectionReason" text,
    "revisionNotes" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.letter_requests OWNER TO muhammadandriansyah;

--
-- Name: letter_templates; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.letter_templates (
    id text NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    "institutionName" text DEFAULT 'PEMERINTAH PROVINSI LAMPUNG'::text NOT NULL,
    "agencyName" text DEFAULT 'BADAN PENDAPATAN DAERAH'::text NOT NULL,
    "agencyAddress" text DEFAULT 'Jl. Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung'::text NOT NULL,
    "agencyContact" text DEFAULT 'Telepon: (0721) 481234 | Pos: 35215 | Website: bapenda.lampungprov.go.id'::text NOT NULL,
    "headerTitle" text DEFAULT 'SURAT IZIN'::text NOT NULL,
    "numberingFormat" text DEFAULT '800/{SEQ}/V.03/{YEAR}'::text NOT NULL,
    "bodyTemplate" text NOT NULL,
    "footerNote" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.letter_templates OWNER TO muhammadandriansyah;

--
-- Name: letter_types; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.letter_types (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    "maxDays" integer DEFAULT 14,
    "requiresAttachment" boolean DEFAULT false NOT NULL,
    "attachmentLabel" text,
    "templateId" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "annualQuota" integer DEFAULT 14,
    "minDays" integer DEFAULT 1
);


ALTER TABLE public.letter_types OWNER TO muhammadandriansyah;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.notifications (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'INFO'::text NOT NULL,
    link text,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.notifications OWNER TO muhammadandriansyah;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.roles (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    level integer DEFAULT 1 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.roles OWNER TO muhammadandriansyah;

--
-- Name: rooms; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.rooms (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    "departmentId" text NOT NULL,
    "headNip" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.rooms OWNER TO muhammadandriansyah;

--
-- Name: users; Type: TABLE; Schema: public; Owner: muhammadandriansyah
--

CREATE TABLE public.users (
    id text NOT NULL,
    username text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    "roleId" text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.users OWNER TO muhammadandriansyah;

--
-- Data for Name: approval_steps; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.approval_steps (id, "workflowId", "stepOrder", "roleCode", title, "isFinal", "createdAt", "updatedAt") FROM stdin;
cmwk4uqzp0011b464runeoysi	wf-bapenda-standard	1	KEPALA_RUANGAN	Pemeriksaan & Verifikasi Kepala Ruangan	f	2026-11-17 03:28:41.509	2026-11-17 04:02:53.717
cmwk4uqzq0013b464wy5zbbhg	wf-bapenda-standard	2	KEPALA_BIDANG	Telaah & Verifikasi Kepala Bidang	f	2026-11-17 03:28:41.511	2026-11-17 04:02:53.718
cmwk4uqzr0015b464iu866vtp	wf-bapenda-standard	3	KEPALA_BADAN	Persetujuan Akhir & Penerbitan Surat Kepala Badan	t	2026-11-17 03:28:41.511	2026-11-17 04:02:53.718
\.


--
-- Data for Name: approval_workflows; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.approval_workflows (id, name, description, "isActive", "createdAt", "updatedAt") FROM stdin;
wf-bapenda-standard	Workflow Berjenjang BAPENDA Lampung (Ruangan -> Bidang -> Kaban)	Alur persetujuan 3 tingkat: Kepala Ruangan, Kepala Bidang, Kepala Badan	t	2026-11-17 03:28:41.506	2026-11-17 03:28:41.506
\.


--
-- Data for Name: approvals; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.approvals (id, "letterRequestId", "approverId", "stepOrder", "roleCode", status, notes, "signatureHash", "ipAddress", "signedAt") FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.audit_logs (id, "userId", "employeeId", action, entity, "entityId", details, "ipAddress", "userAgent", "createdAt") FROM stdin;
cmwk5ak7a000113qgelt5cjeg	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	curl/8.7.1	2026-11-17 03:40:59.204
cmwk5ate3000313qgpjxn187i	cmwk4ur3s001jb46415l6trcd	cmwk4ur3s001lb464198usgbk	LOGIN	User	cmwk4ur3s001jb46415l6trcd	{"username":"karuangan","role":"KEPALA_RUANGAN"}	::1	curl/8.7.1	2026-11-17 03:41:11.115
cmwk5awwe000c13qgy2iyqmpt	cmwk4ur3q001db464tuyl2sub	cmwk4ur3q001fb4645958otac	LOGIN	User	cmwk4ur3q001db464tuyl2sub	{"username":"kabid","role":"KEPALA_BIDANG"}	::1	curl/8.7.1	2026-11-17 03:41:15.663
cmwk5b178000l13qggtibf275	cmwk4ur3b0017b464sefupwbq	cmwk4ur3i0019b464u1i1tsqo	LOGIN	User	cmwk4ur3b0017b464sefupwbq	{"username":"kaban","role":"KEPALA_BADAN"}	::1	curl/8.7.1	2026-11-17 03:41:21.236
cmwk5ig1a000y13qgvx04bt2q	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:47:07.055
cmwk5jzfl001013qgfx31bdn1	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:48:18.85
cmwk5k43o001213qgy9vs7jhy	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	ROLE_SWITCH_DEMO	User	cmwk4ur3t001pb4647uoynn8k	{"switchedTo":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:48:24.9
cmwk5o9ba001413qglk45yh0c	cmwk4ur3s001jb46415l6trcd	cmwk4ur3s001lb464198usgbk	LOGIN	User	cmwk4ur3s001jb46415l6trcd	{"username":"karuangan","role":"KEPALA_RUANGAN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:51:38.279
cmwk5qvul0001rdbch6e3fmgp	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	curl/8.7.1	2026-11-17 03:53:40.798
cmwk5ryr30001hvohka9nl8ja	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:54:31.216
cmwk5tcpz0009hvohh4eri7xd	cmwk4ur3s001jb46415l6trcd	cmwk4ur3s001lb464198usgbk	LOGIN	User	cmwk4ur3s001jb46415l6trcd	{"username":"karuangan","role":"KEPALA_RUANGAN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:55:35.976
cmwk5tp3c000ihvohk2w34ovy	cmwk4ur3q001db464tuyl2sub	cmwk4ur3q001fb4645958otac	LOGIN	User	cmwk4ur3q001db464tuyl2sub	{"username":"kabid","role":"KEPALA_BIDANG"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:55:52.009
cmwk5tx2x000rhvohtcrcgjce	cmwk4ur3b0017b464sefupwbq	cmwk4ur3i0019b464u1i1tsqo	LOGIN	User	cmwk4ur3b0017b464sefupwbq	{"username":"kaban","role":"KEPALA_BADAN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:56:02.362
cmwk5uxzq0016hvohjvpudhpn	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:56:50.199
cmwk5ysme0018hvohpiltsbb8	cmwk4ur3v001xb464223vkta8	cmwk4ur3v001zb4644d3v51x8	LOGIN	User	cmwk4ur3v001xb464223vkta8	{"username":"admin","role":"ADMIN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 03:59:49.863
cmwk65tzt0001x5qmocdycpu8	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Python-urllib/3.14	2026-11-17 04:05:18.234
cmwk65y9a000fx5qmckgxqm2x	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Python-urllib/3.14	2026-11-17 04:05:23.759
cmwk661gb000hx5qmpv9tlssz	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Python-urllib/3.14	2026-11-17 04:05:27.9
cmwk67cs2000jx5qm4llu4nym	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 04:06:29.235
cmwk6dtmp000lx5qmvmnfkkzz	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Python-urllib/3.14	2026-11-17 04:11:31.01
cmwk6fufu0001mj456wymxc84	cmwk4ur3t001pb4647uoynn8k	cmwk4ur3t001rb464o11453ce	LOGIN	User	cmwk4ur3t001pb4647uoynn8k	{"username":"pegawai","role":"PEGAWAI"}	::1	Python-urllib/3.14	2026-11-17 04:13:05.371
cmwk6ham40009mj45z8xx5hmk	cmwk4ur3s001jb46415l6trcd	cmwk4ur3s001lb464198usgbk	LOGIN	User	cmwk4ur3s001jb46415l6trcd	{"username":"karuangan","role":"KEPALA_RUANGAN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 04:14:12.988
cmwk6hobz000imj45vh4k8m78	cmwk4ur3q001db464tuyl2sub	cmwk4ur3q001fb4645958otac	LOGIN	User	cmwk4ur3q001db464tuyl2sub	{"username":"kabid","role":"KEPALA_BIDANG"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 04:14:30.767
cmwk6ibpm000ymj45lbh9d16m	cmwk4ur3b0017b464sefupwbq	cmwk4ur3i0019b464u1i1tsqo	LOGIN	User	cmwk4ur3b0017b464sefupwbq	{"username":"kaban","role":"KEPALA_BADAN"}	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15	2026-11-17 04:15:01.066
cmwk6qy4v0001tk7ocy2jjjlb	cmwk4ur3b0017b464sefupwbq	cmwk4ur3i0019b464u1i1tsqo	LOGIN	User	cmwk4ur3b0017b464sefupwbq	{"username":"kaban","role":"KEPALA_BADAN"}	::1	Python-urllib/3.14	2026-11-17 04:21:43.376
cmwk6qy750003tk7oe0x4x2pc	cmwk4ur3v001xb464223vkta8	cmwk4ur3v001zb4644d3v51x8	LOGIN	User	cmwk4ur3v001xb464223vkta8	{"username":"admin","role":"ADMIN"}	::1	Python-urllib/3.14	2026-11-17 04:21:43.458
cmwk6vu3m0000xgwmxr0js75o	\N	\N	CLEAN_DATABASE_TRANSACTIONS	Database	\N	{"message":"Pembersihan data perizinan uji coba berhasil. Data master pegawai, unit kerja, template dinas, dan alur persetujuan dipertahankan.","cleanedAt":"2026-11-17T04:25:31.425Z"}	127.0.0.1	SIPERIZIN System Maintenance Script	2026-11-17 04:25:31.426
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.departments (id, code, name, description, "headNip", "createdAt", "updatedAt") FROM stdin;
cmwk4uqz10005b4647l0awhj0	SEKRETARIAT	Sekretariat	Pelayanan administrasi umum, keuangan, dan kepegawaian	\N	2026-11-17 03:28:41.485	2026-11-17 04:02:53.705
cmwk4uqz40007b464ips0o7pg	RETRIBUSI	Bidang Retribusi dan Pendapatan Lain-lain	Pengelolaan retribusi dan lain-lain pendapatan sah	\N	2026-11-17 03:28:41.489	2026-11-17 04:02:53.706
cmwk4uqz50008b464erb7q9bo	PENGAWASAN	Bidang Pembinaan dan Pengawasan	Pengawasan, pengendalian, dan teknologi informasi perpajakan	\N	2026-11-17 03:28:41.49	2026-11-17 04:02:53.707
cmwk4uqz30006b464dmo8psne	PAJAK_DAERAH	Bidang Pajak Daerah	Pengelolaan pendapatan pajak daerah Provinsi Lampung	197608122002121003	2026-11-17 03:28:41.487	2026-11-17 04:02:53.832
\.


--
-- Data for Name: digital_signatures; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.digital_signatures (id, "employeeId", "certificateNumber", issuer, "passphraseHash", "signatureImage", "qrStampTemplate", "validFrom", "validUntil", "isActive", "createdAt", "updatedAt") FROM stdin;
cmwk4ur3n001bb4646y5n4jyj	cmwk4ur3i0019b464u1i1tsqo	BSRE-BAPENDA-KABAN-001	Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara	\N	\N	\N	2026-11-17 03:28:41.651	2028-11-17 03:28:41.648	t	2026-11-17 03:28:41.651	2026-11-17 04:02:53.827
cmwk4ur3r001hb464ijnye4fe	cmwk4ur3q001fb4645958otac	BSRE-BAPENDA-KABID-002	Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara	\N	\N	\N	2026-11-17 03:28:41.655	2028-11-17 03:28:41.655	t	2026-11-17 03:28:41.655	2026-11-17 04:02:53.828
cmwk4ur3t001nb464koprs95w	cmwk4ur3s001lb464198usgbk	BSRE-BAPENDA-KARUANGAN-003	Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara	\N	\N	\N	2026-11-17 03:28:41.657	2028-11-17 03:28:41.657	t	2026-11-17 03:28:41.657	2026-11-17 04:02:53.829
\.


--
-- Data for Name: document_verifications; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.document_verifications (id, "documentId", "verificationCode", "verificationUrl", "qrCodeDataUrl", "verifiedCount", "lastVerifiedAt", "lastVerifierIp", "createdAt") FROM stdin;
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.employees (id, nip, name, gender, rank, "position", phone, email, "departmentId", "roomId", "userId", "createdAt", "updatedAt") FROM stdin;
cmwk4ur3i0019b464u1i1tsqo	197205141998031002	Dr. Ir. H. Slamet Riadi, M.M.	L	Pembina Utama Madya (IV/d)	Kepala Badan Pendapatan Daerah Provinsi Lampung	081272001122	kaban@lampungprov.go.id	\N	\N	cmwk4ur3b0017b464sefupwbq	2026-11-17 03:28:41.646	2026-11-17 04:02:53.826
cmwk4ur3q001fb4645958otac	197608122002121003	H. Ahmad Fauzi, S.E., M.Si.	L	Pembina Tingkat I (IV/b)	Kepala Bidang Pajak Daerah	081373112233	kabid.pajak@lampungprov.go.id	cmwk4uqz30006b464dmo8psne	\N	cmwk4ur3q001db464tuyl2sub	2026-11-17 03:28:41.655	2026-11-17 04:02:53.828
cmwk4ur3s001lb464198usgbk	198104192006042005	Dra. Hj. Siti Rahmawati, M.M.	P	Penata Tingkat I (III/d)	Kepala Seksi Pendataan & Pendaftaran Pajak	081279223344	karuangan.pajak@lampungprov.go.id	cmwk4uqz30006b464dmo8psne	cmwk4uqz9000eb464y51xf9wa	cmwk4ur3s001jb46415l6trcd	2026-11-17 03:28:41.656	2026-11-17 04:02:53.829
cmwk4ur3t001rb464o11453ce	199403152020121004	Rian Pratama, S.Kom.	L	Penata Muda (III/a)	Pengelola Sistem Informasi Perpajakan	082181334455	rian.pratama@lampungprov.go.id	cmwk4uqz30006b464dmo8psne	cmwk4uqz9000eb464y51xf9wa	cmwk4ur3t001pb4647uoynn8k	2026-11-17 03:28:41.658	2026-11-17 04:02:53.83
cmwk4ur3u001vb4642f0oc33z	199710202022032008	Nurul Hidayah, A.Md.	P	Pengatur (II/c)	Pengadministrasi Pelayanan Pajak	085269445566	nurul.hidayah@lampungprov.go.id	cmwk4uqz30006b464dmo8psne	cmwk4uqz9000eb464y51xf9wa	cmwk4ur3u001tb464x32n28yt	2026-11-17 03:28:41.659	2026-11-17 04:02:53.83
cmwk4ur3v001zb4644d3v51x8	199001012015011001	Administrator SIPERIZIN	L	Penata (III/c)	Pranata Komputer Ahli Muda / Administrator	081179009988	admin.siperizin@lampungprov.go.id	cmwk4uqz50008b464erb7q9bo	cmwk4uqzb000kb464mfonlzkl	cmwk4ur3v001xb464223vkta8	2026-11-17 03:28:41.66	2026-11-17 04:02:53.831
\.


--
-- Data for Name: letter_documents; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.letter_documents (id, "letterRequestId", "documentNumber", "issueDate", "pdfPath", "documentHash", status, "generatedByNip", "generatedByName", "downloadCount", "lastDownloadedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: letter_requests; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.letter_requests (id, "requestNumber", "employeeId", "letterTypeId", "workflowId", "startDate", "endDate", "durationDays", reason, destination, "activityName", "attachmentUrl", "attachmentName", status, "currentStep", "rejectionReason", "revisionNotes", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: letter_templates; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.letter_templates (id, name, code, "institutionName", "agencyName", "agencyAddress", "agencyContact", "headerTitle", "numberingFormat", "bodyTemplate", "footerNote", "isActive", "createdAt", "updatedAt") FROM stdin;
cmwk4uqzc000lb4643q2ei9sp	Template Standar Surat Izin BAPENDA Lampung	STD_IZIN_2026	PEMERINTAH PROVINSI LAMPUNG	BADAN PENDAPATAN DAERAH	Jl. Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung	Telepon: (0721) 481234 | Pos: 35215 | Pos-el: bapenda@lampungprov.go.id	SURAT IZIN	800/{SEQ}/V.03/{YEAR}	Kepala Badan Pendapatan Daerah Provinsi Lampung dengan ini memberikan izin kepada pegawai yang bersangkutan sesuai dengan rincian permohonan terlampir.	Surat ini diterbitkan secara sah dan ditandatangani secara elektronik menggunakan sertifikat digital tersertifikasi.	t	2026-11-17 03:28:41.496	2026-11-17 03:28:41.496
\.


--
-- Data for Name: letter_types; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.letter_types (id, code, name, description, "maxDays", "requiresAttachment", "attachmentLabel", "templateId", "isActive", "createdAt", "updatedAt", "annualQuota", "minDays") FROM stdin;
cmwk4uqze000nb46483gi90hy	CUTI	Surat Izin Cuti	Pengajuan cuti tahunan pegawai. Minimal pengajuan 3 hari kerja, kuota maksimal 14 hari per tahun.	14	f	\N	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.499	2026-11-17 04:02:53.712	14	3
cmwk5z4vj000pdha66mlh7er8	SAKIT	Surat Izin Sakit	Izin tidak hadir bekerja karena sakit. Wajib melampirkan Surat Keterangan Dokter dari fasilitas kesehatan resmi.	14	t	Surat Keterangan Dokter / Klinik / Rumah Sakit	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 04:00:05.744	2026-11-17 04:02:53.713	30	1
cmwk4uqzg000pb464h5xgcfkx	TIDAK_MASUK	Surat Izin Tidak Masuk Kerja	Izin tidak hadir dalam kedinasan karena keperluan dinas khusus atau halangan mendadak.	3	f	\N	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.5	2026-11-17 04:02:53.713	14	1
cmwk4uqzh000rb464dd4ae0j9	KELUAR_KANTOR	Surat Izin Keluar Kantor	Izin meninggalkan kantor sementara pada jam kerja untuk keperluan resmi kedinasan/mendesak.	1	f	\N	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.501	2026-11-17 04:02:53.714	14	1
cmwk4uqzi000tb464y6og8ixv	PERJALANAN_DINAS	Surat Izin Perjalanan Dinas	Surat tugas dan izin perjalanan dinas dalam/luar daerah BAPENDA Provinsi Lampung.	7	t	Surat Undangan / Kerangka Acuan Kerja (KAK)	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.502	2026-11-17 04:02:53.715	14	1
cmwk4uqzj000vb4647l9r6nsl	MENGIKUTI_KEGIATAN	Surat Izin Mengikuti Kegiatan	Izin mengikuti bimtek, workshop, seminar, sosialisasi, atau pelatihan kedinasan.	5	t	Surat Undangan Bimtek / Brosur Pelatihan	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.503	2026-11-17 04:02:53.715	14	1
cmwk4uqzk000xb4645ymuciym	KEPERLUAN_PRIBADI	Surat Izin Keperluan Pribadi	Izin meninggalkan tugas kedinasan untuk urusan keluarga mendesak atau keperluan pribadi.	2	f	\N	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.504	2026-11-17 04:02:53.715	14	1
cmwk4uqzl000zb464iwi6bxw1	KETERANGAN_LAIN	Surat Keterangan dan Permohonan Lainnya	Surat keterangan kedinasan dan permohonan administratif internal lainnya.	30	t	Dokumen Dasar Permohonan	cmwk4uqzc000lb4643q2ei9sp	t	2026-11-17 03:28:41.505	2026-11-17 04:02:53.716	14	1
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.notifications (id, "userId", title, message, type, link, "isRead", "createdAt") FROM stdin;
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.roles (id, code, name, description, level, "createdAt", "updatedAt") FROM stdin;
cmwk4uqyt0000b464rl3gf1my	PEGAWAI	Pegawai / Pemohon	Pegawai pemohon surat izin	1	2026-11-17 03:28:41.477	2026-11-17 04:02:53.697
cmwk4uqyy0001b464vj0pv0xu	KEPALA_RUANGAN	Kepala Ruangan / Seksi	Pemeriksa tahap pertama tingkat ruangan/seksi	2	2026-11-17 03:28:41.482	2026-11-17 04:02:53.704
cmwk4uqyz0002b464ofbt77ms	KEPALA_BIDANG	Kepala Bidang	Pemeriksa tahap kedua tingkat bidang	3	2026-11-17 03:28:41.483	2026-11-17 04:02:53.704
cmwk4uqz00003b464u6bkib3h	KEPALA_BADAN	Kepala Badan	Pejabat penandatangan dan persetujuan akhir tingkat badan	4	2026-11-17 03:28:41.484	2026-11-17 04:02:53.704
cmwk4uqz00004b464it3k5n49	ADMIN	Administrator Sistem	Pengelola master data, user, template dan sistem	99	2026-11-17 03:28:41.485	2026-11-17 04:02:53.705
\.


--
-- Data for Name: rooms; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.rooms (id, code, name, description, "departmentId", "headNip", "createdAt", "updatedAt") FROM stdin;
cmwk4uqz6000ab464tfhdto5z	SUB_KEPEGAWAIAN	Subbagian Umum & Kepegawaian	\N	cmwk4uqz10005b4647l0awhj0	\N	2026-11-17 03:28:41.491	2026-11-17 04:02:53.707
cmwk4uqz9000cb464r0aq2cbu	SUB_KEUANGAN	Subbagian Keuangan & Aset	\N	cmwk4uqz10005b4647l0awhj0	\N	2026-11-17 03:28:41.493	2026-11-17 04:02:53.708
cmwk4uqza000gb4640w3ga7c9	SEKSI_PENETAPAN	Seksi Penetapan & Penagihan Pajak	\N	cmwk4uqz30006b464dmo8psne	\N	2026-11-17 03:28:41.494	2026-11-17 04:02:53.709
cmwk4uqza000ib464gf0v7jbd	SEKSI_RETRIBUSI	Seksi Retribusi Daerah	\N	cmwk4uqz40007b464ips0o7pg	\N	2026-11-17 03:28:41.495	2026-11-17 04:02:53.709
cmwk4uqzb000kb464mfonlzkl	SEKSI_IT_WAS	Seksi Pengawasan & TI Perpajakan	\N	cmwk4uqz50008b464erb7q9bo	\N	2026-11-17 03:28:41.495	2026-11-17 04:02:53.709
cmwk4uqz9000eb464y51xf9wa	SEKSI_PENDATAAN	Seksi Pendataan & Pendaftaran Pajak	\N	cmwk4uqz30006b464dmo8psne	198104192006042005	2026-11-17 03:28:41.494	2026-11-17 04:02:53.832
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: muhammadandriansyah
--

COPY public.users (id, username, email, "passwordHash", "roleId", "isActive", "createdAt", "updatedAt") FROM stdin;
cmwk4ur3b0017b464sefupwbq	kaban	kaban@lampungprov.go.id	$2a$10$shKXr6tLvqAWPrau./RbGeaax.xqW1dcxPa9QRwpQEA/xKJiZEqAa	cmwk4uqz00003b464u6bkib3h	t	2026-11-17 03:28:41.64	2026-11-17 04:02:53.825
cmwk4ur3q001db464tuyl2sub	kabid	kabid.pajak@lampungprov.go.id	$2a$10$shKXr6tLvqAWPrau./RbGeaax.xqW1dcxPa9QRwpQEA/xKJiZEqAa	cmwk4uqyz0002b464ofbt77ms	t	2026-11-17 03:28:41.654	2026-11-17 04:02:53.828
cmwk4ur3s001jb46415l6trcd	karuangan	karuangan.pajak@lampungprov.go.id	$2a$10$shKXr6tLvqAWPrau./RbGeaax.xqW1dcxPa9QRwpQEA/xKJiZEqAa	cmwk4uqyy0001b464vj0pv0xu	t	2026-11-17 03:28:41.656	2026-11-17 04:02:53.829
cmwk4ur3t001pb4647uoynn8k	pegawai	rian.pratama@lampungprov.go.id	$2a$10$shKXr6tLvqAWPrau./RbGeaax.xqW1dcxPa9QRwpQEA/xKJiZEqAa	cmwk4uqyt0000b464rl3gf1my	t	2026-11-17 03:28:41.657	2026-11-17 04:02:53.829
cmwk4ur3u001tb464x32n28yt	pegawai2	nurul.hidayah@lampungprov.go.id	$2a$10$shKXr6tLvqAWPrau./RbGeaax.xqW1dcxPa9QRwpQEA/xKJiZEqAa	cmwk4uqyt0000b464rl3gf1my	t	2026-11-17 03:28:41.658	2026-11-17 04:02:53.83
cmwk4ur3v001xb464223vkta8	admin	admin.siperizin@lampungprov.go.id	$2a$10$MO06L5Oke/UsNEzHv.Iq3OSOZVJ3mGu7DJp5sp2VRkgwtIngeJvFa	cmwk4uqz00004b464it3k5n49	t	2026-11-17 03:28:41.659	2026-11-17 04:02:53.831
\.


--
-- Name: approval_steps approval_steps_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approval_steps
    ADD CONSTRAINT approval_steps_pkey PRIMARY KEY (id);


--
-- Name: approval_workflows approval_workflows_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approval_workflows
    ADD CONSTRAINT approval_workflows_pkey PRIMARY KEY (id);


--
-- Name: approvals approvals_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT approvals_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: digital_signatures digital_signatures_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.digital_signatures
    ADD CONSTRAINT digital_signatures_pkey PRIMARY KEY (id);


--
-- Name: document_verifications document_verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.document_verifications
    ADD CONSTRAINT document_verifications_pkey PRIMARY KEY (id);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: letter_documents letter_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_documents
    ADD CONSTRAINT letter_documents_pkey PRIMARY KEY (id);


--
-- Name: letter_requests letter_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_requests
    ADD CONSTRAINT letter_requests_pkey PRIMARY KEY (id);


--
-- Name: letter_templates letter_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_templates
    ADD CONSTRAINT letter_templates_pkey PRIMARY KEY (id);


--
-- Name: letter_types letter_types_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_types
    ADD CONSTRAINT letter_types_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: rooms rooms_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT rooms_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: approval_steps_workflowId_stepOrder_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "approval_steps_workflowId_stepOrder_key" ON public.approval_steps USING btree ("workflowId", "stepOrder");


--
-- Name: approvals_letterRequestId_stepOrder_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "approvals_letterRequestId_stepOrder_key" ON public.approvals USING btree ("letterRequestId", "stepOrder");


--
-- Name: audit_logs_createdAt_idx; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE INDEX "audit_logs_createdAt_idx" ON public.audit_logs USING btree ("createdAt");


--
-- Name: audit_logs_entity_entityId_idx; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE INDEX "audit_logs_entity_entityId_idx" ON public.audit_logs USING btree (entity, "entityId");


--
-- Name: departments_code_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX departments_code_key ON public.departments USING btree (code);


--
-- Name: digital_signatures_certificateNumber_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "digital_signatures_certificateNumber_key" ON public.digital_signatures USING btree ("certificateNumber");


--
-- Name: digital_signatures_employeeId_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "digital_signatures_employeeId_key" ON public.digital_signatures USING btree ("employeeId");


--
-- Name: document_verifications_documentId_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "document_verifications_documentId_key" ON public.document_verifications USING btree ("documentId");


--
-- Name: document_verifications_verificationCode_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "document_verifications_verificationCode_key" ON public.document_verifications USING btree ("verificationCode");


--
-- Name: employees_nip_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX employees_nip_key ON public.employees USING btree (nip);


--
-- Name: employees_userId_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "employees_userId_key" ON public.employees USING btree ("userId");


--
-- Name: letter_documents_documentHash_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "letter_documents_documentHash_key" ON public.letter_documents USING btree ("documentHash");


--
-- Name: letter_documents_documentNumber_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "letter_documents_documentNumber_key" ON public.letter_documents USING btree ("documentNumber");


--
-- Name: letter_documents_letterRequestId_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "letter_documents_letterRequestId_key" ON public.letter_documents USING btree ("letterRequestId");


--
-- Name: letter_requests_employeeId_idx; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE INDEX "letter_requests_employeeId_idx" ON public.letter_requests USING btree ("employeeId");


--
-- Name: letter_requests_requestNumber_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX "letter_requests_requestNumber_key" ON public.letter_requests USING btree ("requestNumber");


--
-- Name: letter_requests_status_idx; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE INDEX letter_requests_status_idx ON public.letter_requests USING btree (status);


--
-- Name: letter_templates_code_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX letter_templates_code_key ON public.letter_templates USING btree (code);


--
-- Name: letter_types_code_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX letter_types_code_key ON public.letter_types USING btree (code);


--
-- Name: notifications_userId_isRead_idx; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE INDEX "notifications_userId_isRead_idx" ON public.notifications USING btree ("userId", "isRead");


--
-- Name: roles_code_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX roles_code_key ON public.roles USING btree (code);


--
-- Name: rooms_code_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX rooms_code_key ON public.rooms USING btree (code);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_username_key; Type: INDEX; Schema: public; Owner: muhammadandriansyah
--

CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);


--
-- Name: approval_steps approval_steps_workflowId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approval_steps
    ADD CONSTRAINT "approval_steps_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES public.approval_workflows(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: approvals approvals_approverId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES public.employees(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: approvals approvals_letterRequestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_letterRequestId_fkey" FOREIGN KEY ("letterRequestId") REFERENCES public.letter_requests(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_employeeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "audit_logs_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES public.employees(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: audit_logs audit_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: digital_signatures digital_signatures_employeeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.digital_signatures
    ADD CONSTRAINT "digital_signatures_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES public.employees(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: document_verifications document_verifications_documentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.document_verifications
    ADD CONSTRAINT "document_verifications_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES public.letter_documents(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: employees employees_departmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "employees_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.departments(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: employees employees_roomId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "employees_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES public.rooms(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: employees employees_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT "employees_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: letter_documents letter_documents_letterRequestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_documents
    ADD CONSTRAINT "letter_documents_letterRequestId_fkey" FOREIGN KEY ("letterRequestId") REFERENCES public.letter_requests(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: letter_requests letter_requests_employeeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_requests
    ADD CONSTRAINT "letter_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES public.employees(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: letter_requests letter_requests_letterTypeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_requests
    ADD CONSTRAINT "letter_requests_letterTypeId_fkey" FOREIGN KEY ("letterTypeId") REFERENCES public.letter_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: letter_requests letter_requests_workflowId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_requests
    ADD CONSTRAINT "letter_requests_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES public.approval_workflows(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: letter_types letter_types_templateId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.letter_types
    ADD CONSTRAINT "letter_types_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES public.letter_templates(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: notifications notifications_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: rooms rooms_departmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT "rooms_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.departments(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: users users_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: muhammadandriansyah
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict w14Z3LApJ52QjcOQue38oC53yVIw0PAjXRpjbO3uIrx62AL2Tw7N5vFEKOClI3a

