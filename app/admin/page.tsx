"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Activity,
  Award,
  BookOpen,
  CalendarDays,
  Download,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  TreePine,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type AdminOverview = {
  currentAdmin?: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: "ADMIN" | "MEMBER" | "VOLUNTEER";
    isActive: boolean;
  };
  stats: {
    totalMembers: number;
    totalVolunteers: number;
    totalDonationsInr: number;
    verifiedDonationsCount: number;
    activeProjects: number;
    upcomingEvents: number;
    pendingApplications: number;
  };
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    role: "ADMIN" | "MEMBER" | "VOLUNTEER";
    isActive: boolean;
  }>;
  members: Array<{
    id: string;
    userId: string;
    memberCode: string;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    occupation: string | null;
    status: string;
    joinedAt: string | null;
    createdAt: string;
    user: {
      fullName: string;
      email: string;
      phone: string | null;
      isActive: boolean;
    };
    memberships: Array<{
      id: string;
      tier: string;
      status: string;
      cardNumber: string | null;
      notes?: string | null;
    }>;
  }>;
  memberships: Array<{
    id: string;
    tier: string;
    status: string;
    cardNumber: string | null;
    notes?: string | null;
    member: { memberCode: string; user: { fullName: string; email: string } };
  }>;
  volunteers: Array<{
    id: string;
    volunteerCode: string;
    status: string;
    totalHours: number;
    certificateReady: boolean;
    skills: string[];
    user: { fullName: string; email: string };
  }>;
  donations: Array<{
    id: string;
    donorName: string;
    donorEmail: string;
    donorPhone: string | null;
    amountInPaise: number;
    purpose: string;
    paymentType: string;
    transactionId: string | null;
    status: string;
    referenceCode: string;
    createdAt: string;
    receipt: { id: string; receiptNumber: string } | null;
    project: { title: string } | null;
    luckyDrawTicket: { ticketNumber: string } | null;
  }>;
  projects: Array<{
    id: string;
    title: string;
    location: string;
    status: string;
    treesPlanted: number;
    targetTrees: number;
  }>;
  events: Array<{
    id: string;
    title: string;
    location?: string;
    description?: string;
    capacity?: number | null;
    imageUrl?: string | null;
    startDate: string;
    status: string;
    registrations: Array<{
      id: string;
      name: string;
      email: string;
      phone?: string | null;
      roleType: string;
      attendance: string;
    }>;
  }>;
  campaigns?: Array<{
    id: string;
    title: string;
    status: string;
    startDate: string | null;
  }>;
  gallery: Array<{
    id: string;
    title: string;
    mediaType: string;
    category: string;
    mediaUrl?: string;
    caption?: string | null;
  }>;
  courses: Array<{
    id: string;
    title: string;
    instructor: string;
    _count: { materials: number; enrollments: number };
  }>;
  announcements: Array<{ id: string; title: string; audience: string; publishedAt: string }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor: { fullName: string; email: string } | null;
  }>;
  womenCases: Array<{
    id: string;
    caseCode: string;
    reporterName: string | null;
    reporterPhone: string | null;
    reporterEmail: string | null;
    location: string;
    category: string;
    urgency: string;
    description: string;
    isAnonymous: boolean;
    status: string;
    adminNotes: string | null;
    createdAt: string;
  }>;
  luckyDraws: Array<{
    id: string;
    title: string;
    description: string | null;
    ticketPriceInr: number;
    autoIssueOnTreeDonation: boolean;
    isEnabled: boolean;
    legalReviewChecked: boolean;
  }>;
  luckyDrawTickets: Array<{
    id: string;
    ticketNumber: string;
    holderName: string;
    holderEmail: string;
    holderPhone: string | null;
    sourceType: string;
    amountInPaise: number;
    isWinner: boolean;
    issuedAt: string;
    luckyDraw: { title: string };
    donation: { referenceCode: string } | null;
  }>;
  donorMembers: Array<{
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: string;
    isActive: boolean;
    createdAt: string;
    member: {
      id: string;
      memberCode: string;
      address: string | null;
      city: string | null;
      state: string | null;
      pincode: string | null;
      occupation: string | null;
      status: string;
      joinedAt: string | null;
    } | null;
    luckyDrawTickets: Array<{
      id: string;
      ticketNumber: string;
      status: string;
    }>;
    totalDonatedInr: number;
    donationsCount: number;
    donations: AdminOverview["donations"];
  }>;
  contactMessages?: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    isResolved: boolean;
    createdAt: string;
  }>;
};

type AdminTab =
  | "overview"
  | "users"
  | "memberships"
  | "donors"
  | "volunteers"
  | "womenSafety"
  | "donations"
  | "luckyDraw"
  | "projects"
  | "events"
  | "media"
  | "academy"
  | "announcements"
  | "messages"
  | "audit";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberPaymentFilter, setMemberPaymentFilter] = useState("ALL");
  const [memberStatusFilter, setMemberStatusFilter] = useState("ALL");
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [memberSubTab, setMemberSubTab] = useState<"members" | "failed">("members");
  const [donorSearch, setDonorSearch] = useState("");
  const [selectedDonorId, setSelectedDonorId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedVolunteerEventId, setSelectedVolunteerEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<{
    id: string;
    title: string;
    location: string;
    startDate: string;
    capacity: string;
    imageUrl: string;
    description: string;
    status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  } | null>(null);
  const [savingEventEdit, setSavingEventEdit] = useState(false);
  const [editingMedia, setEditingMedia] = useState<{
    id: string;
    title: string;
    category: string;
    mediaUrl: string;
    caption: string;
  } | null>(null);
  const [savingMediaEdit, setSavingMediaEdit] = useState(false);

  // Manual Member form state
  const [showAddMember, setShowAddMember] = useState(false);
  const [mFullName, setMFullName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mCity, setMCity] = useState("");
  const [mState, setMState] = useState("");
  const [mPincode, setMPincode] = useState("");
  const [mAddress, setMAddress] = useState("");
  const [mOccupation, setMOccupation] = useState("");
  const [mTier, setMTier] = useState<
    | "NATUREPRENEUR"
    | "GREEN_PATRON"
    | "EARTH_GUARDIAN"
    | "LEGACY_AMBASSADOR"
    | "GLOBAL_NATURE_LEADER"
  >("NATUREPRENEUR");
  const [mAmountInr, setMAmountInr] = useState(1000);
  const [mPaymentType, setMPaymentType] = useState<
    "Cash in Hand" | "Online" | "UPI" | "Bank Transfer"
  >("Cash in Hand");
  const [mTransactionId, setMTransactionId] = useState("");
  const [savingMember, setSavingMember] = useState(false);

  // Manual Donation form state
  const [showAddDonation, setShowAddDonation] = useState(false);
  const [dDonorName, setDDonorName] = useState("");
  const [dDonorEmail, setDDonorEmail] = useState("");
  const [dDonorPhone, setDDonorPhone] = useState("");
  const [dAmountInr, setDAmountInr] = useState(1000);
  const [dPurpose, setDPurpose] = useState("Tree Plantation");
  const [dProjectId, setDProjectId] = useState("");
  const [dPaymentType, setDPaymentType] = useState<
    "Cash in Hand" | "Online" | "UPI" | "Bank Transfer"
  >("Cash in Hand");
  const [dTransactionId, setDTransactionId] = useState("");
  const [savingDonation, setSavingDonation] = useState(false);

  // Forms state
  const [projTitle, setProjTitle] = useState("");
  const [projSlug, setProjSlug] = useState("");
  const [projCategory, setProjCategory] = useState("Tree Plantation");
  const [projLocation, setProjLocation] = useState("");
  const [projTargetTrees, setProjTargetTrees] = useState(500);
  const [projDesc, setProjDesc] = useState("");
  const [projCoverImageUrl, setProjCoverImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [evTitle, setEvTitle] = useState("");
  const [evSlug, setEvSlug] = useState("");
  const [evLocation, setEvLocation] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evCapacity, setEvCapacity] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evImageUrl, setEvImageUrl] = useState("");
  const [evFormMode, setEvFormMode] = useState<"event" | "campaign">("event");

  const [campTitle, setCampTitle] = useState("");
  const [campProjectId, setCampProjectId] = useState("");
  const [campDate, setCampDate] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [campBannerUrl, setCampBannerUrl] = useState("");

  const [galTitle, setGalTitle] = useState("");
  const [galCategory, setGalCategory] = useState("Plantation");
  const [galType, setGalType] = useState<"PHOTO" | "VIDEO">("PHOTO");
  const [galUrl, setGalUrl] = useState("");
  const [galCaption, setGalCaption] = useState("");

  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseInstructor, setCourseInstructor] = useState("");
  const [courseCategory, setCourseCategory] = useState("Environment");
  const [courseDesc, setCourseDesc] = useState("");

  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annAudience, setAnnAudience] = useState<"ALL" | "MEMBERS" | "VOLUNTEERS">("ALL");

  const [drawTitle, setDrawTitle] = useState("");
  const [drawPrice, setDrawPrice] = useState(100);
  const [drawDesc, setDrawDesc] = useState("");
  const [drawLegalChecked, setDrawLegalChecked] = useState(false);
  const [drawAutoTree, setDrawAutoTree] = useState(true);

  const [donSearch, setDonSearch] = useState("");
  const [donPaymentFilter, setDonPaymentFilter] = useState("ALL");
  const [donStatusFilter, setDonStatusFilter] = useState("ALL");

  const [womenSearch, setWomenSearch] = useState("");
  const [womenStatusFilter, setWomenStatusFilter] = useState("ALL");
  const [contactSearch, setContactSearch] = useState("");
  const [contactFilter, setContactFilter] = useState<"ALL" | "PENDING" | "RESOLVED">("ALL");
  const [womenChatCase, setWomenChatCase] = useState<
    AdminOverview["womenCases"][number] | null
  >(null);
  const [womenChatNote, setWomenChatNote] = useState("");
  const [womenCallCase, setWomenCallCase] = useState<
    AdminOverview["womenCases"][number] | null
  >(null);
  const [womenCallNote, setWomenCallNote] = useState("");

  // Admin management & password change state
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPhone, setNewAdminPhone] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [curPassword, setCurPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function loadOverview(silent = false) {
    if (!silent) {
      setLoading(true);
    }
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      router.push("/admin/login?reason=session_expired");
      return;
    }
    if (res.status === 403) {
      router.push("/unauthorized");
      return;
    }
    if (res.ok) {
      setData(await res.json());
    }
    if (!silent) {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadOverview(true);
      setMsg("Dashboard refreshed.");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  // Auto-logout admin after 30 minutes of inactivity or session expiry
  useEffect(() => {
    const ADMIN_IDLE_MS = 30 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout>;

    const triggerSessionTimeout = async () => {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut().catch(() => {});
      }
      router.push("/admin/login?reason=session_expired");
    };

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(triggerSessionTimeout, ADMIN_IDLE_MS);
    };

    const events = ["mousedown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [router]);

  async function updateUser(userId: string, patch: { role?: string; isActive?: boolean }) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            users: prev.users.map((u) =>
              u.id === userId
                ? {
                    ...u,
                    isActive: patch.isActive ?? u.isActive,
                    role:
                      (patch.role as "ADMIN" | "MEMBER" | "VOLUNTEER" | undefined) ?? u.role,
                  }
                : u
            ),
          }
        : prev
    );
    setMsg("User updated.");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    if (res.ok) {
      void loadOverview(true);
    } else {
      setMsg("Failed to update user.");
      void loadOverview(true);
    }
  }

  async function decideApplication(
    kind: "MEMBERSHIP" | "VOLUNTEER",
    id: string,
    status: "APPROVED" | "REJECTED" | "INFO_REQUESTED",
    extra?: { issueCertificate?: boolean; addHours?: number; remarks?: string }
  ) {
    // Optimistic UI update so Approve / Request Info / Reject respond instantaneously
    setData((prev) => {
      if (!prev) return prev;
      if (kind === "MEMBERSHIP") {
        const targetMembership = prev.memberships.find((m) => m.id === id);
        const refMatch = targetMembership?.notes?.match(/Ref:\s*(AYK-MEMPAY-[A-Z0-9-]+)/);
        const nextNotes = (notes?: string | null) =>
          status === "APPROVED" && notes
            ? notes.replace(/Pay Later \(Cash\)/gi, "Cash in Hand")
            : notes;

        return {
          ...prev,
          memberships: prev.memberships.map((m) =>
            m.id === id ? { ...m, status, notes: nextNotes(m.notes) } : m
          ),
          members: prev.members.map((mem) => {
            const hasTarget = mem.memberships.some((m) => m.id === id);
            if (!hasTarget) return mem;
            const updatedPlans = mem.memberships.map((m) =>
              m.id === id ? { ...m, status, notes: nextNotes(m.notes) } : m
            );
            const hasOtherApproved = updatedPlans.some((m) => m.status === "APPROVED");
            return {
              ...mem,
              status:
                status === "APPROVED"
                  ? "APPROVED"
                  : status === "REJECTED" && hasOtherApproved
                  ? mem.status
                  : status,
              memberships: updatedPlans,
            };
          }),
          donations: refMatch?.[1]
            ? prev.donations.map((d) =>
                d.referenceCode === refMatch[1]
                  ? {
                      ...d,
                      status:
                        status === "APPROVED"
                          ? "VERIFIED"
                          : status === "REJECTED"
                          ? "FAILED"
                          : d.status,
                      paymentType:
                        status === "APPROVED" && d.paymentType.toLowerCase().includes("cash")
                          ? "Cash in Hand"
                          : d.paymentType,
                    }
                  : d
              )
            : prev.donations,
        };
      }
      return {
        ...prev,
        volunteers: prev.volunteers.map((v) => (v.id === id ? { ...v, status } : v)),
      };
    });
    setMsg(`${kind} updated to ${status}.`);

    const res = await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, status, ...extra }),
    });
    if (res.ok) {
      void loadOverview(true);
    } else {
      setMsg(`Failed to update ${kind.toLowerCase()} status.`);
      void loadOverview(true);
    }
  }

  async function handleAdminImageUpload(
    file: File,
    folder: "aykon/projects" | "aykon/media" | "aykon/events",
    onUrl: (url: string) => void
  ) {
    setUploadingImage(true);
    setMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.url) {
        onUrl(json.url);
        setMsg("Image uploaded successfully.");
      } else {
        setMsg(json.error || "Image upload failed.");
      }
    } catch {
      setMsg("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        slug: projSlug || projTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: projCategory,
        location: projLocation,
        targetTrees: Number(projTargetTrees),
        description: projDesc,
        coverImageUrl: projCoverImageUrl || null,
        status: "ACTIVE",
        isApproved: true,
      }),
    });
    if (res.ok) {
      setMsg("Project created.");
      setProjTitle("");
      setProjSlug("");
      setProjDesc("");
      setProjCoverImageUrl("");
      void loadOverview(true);
    }
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evTitle,
        slug: `${(evSlug || evTitle).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
        location: evLocation,
        startDate: evDate,
        capacity: evCapacity ? Number(evCapacity) : null,
        imageUrl: evImageUrl || null,
        description: evDesc,
        status: "UPCOMING",
        isPublished: true,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Event published.");
      setEvTitle("");
      setEvSlug("");
      setEvLocation("");
      setEvDate("");
      setEvCapacity("");
      setEvImageUrl("");
      setEvDesc("");
      void loadOverview(true);
    } else {
      setMsg(json.error || "Failed to create event");
    }
  }

  async function createCampaign(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_CAMPAIGN",
        title: campTitle,
        slug: `${campTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
        projectId: campProjectId || null,
        startDate: campDate || null,
        bannerUrl: campBannerUrl || null,
        description: campDesc,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Campaign published.");
      setCampTitle("");
      setCampProjectId("");
      setCampDate("");
      setCampBannerUrl("");
      setCampDesc("");
      void loadOverview(true);
    } else {
      setMsg(json.error || "Failed to publish campaign");
    }
  }

  async function markAttendance(registrationId: string, attendance: "PRESENT" | "ABSENT") {
    const res = await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId, attendance }),
    });
    if (res.ok) {
      setMsg("Attendance updated.");
      void loadOverview(true);
    }
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    if (!galUrl.trim()) {
      setMsg("Please upload a photo or enter a media URL.");
      return;
    }
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: galTitle,
        category: galCategory,
        mediaType: galType,
        mediaUrl: galUrl,
        caption: galCaption.trim() || null,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg("Media item added.");
      setGalTitle("");
      setGalUrl("");
      setGalCaption("");
      void loadOverview(true);
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: courseTitle,
        slug: courseSlug || courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        instructor: courseInstructor,
        category: courseCategory,
        description: courseDesc,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg("Course created.");
      setCourseTitle("");
      setCourseSlug("");
      setCourseDesc("");
      void loadOverview(true);
    }
  }

  async function publishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: annTitle,
        body: annBody,
        audience: annAudience,
        sendInAppNotification: true,
      }),
    });
    if (res.ok) {
      setMsg("Announcement published & notifications sent.");
      setAnnTitle("");
      setAnnBody("");
      void loadOverview(true);
    }
  }

  async function updateSafetyCase(
    id: string,
    status: "UNDER_REVIEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
    adminNotes?: string
  ) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            womenCases: prev.womenCases.map((wc) =>
              wc.id === id
                ? { ...wc, status, adminNotes: adminNotes ?? wc.adminNotes }
                : wc
            ),
          }
        : prev
    );
    setMsg(`Safety case updated to ${status}.`);

    const res = await fetch("/api/admin/women-safety", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminNotes }),
    });
    if (res.ok) {
      void loadOverview(true);
    } else {
      setMsg("Failed to update safety case.");
      void loadOverview(true);
    }
  }

  async function createLuckyDraw(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/lucky-draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: drawTitle,
        description: drawDesc,
        ticketPriceInr: Number(drawPrice),
        autoIssueOnTreeDonation: drawAutoTree,
        legalReviewChecked: drawLegalChecked,
        isEnabled: drawLegalChecked,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Lucky Draw campaign created.");
      setDrawTitle("");
      setDrawDesc("");
      void loadOverview(true);
    } else {
      setMsg(json.error || "Failed to create Lucky Draw");
    }
  }

  async function patchLuckyDraw(payload: {
    action: "TOGGLE" | "MARK_WINNER" | "PICK_RANDOM_WINNER";
    drawId?: string;
    ticketId?: string;
    isEnabled?: boolean;
  }) {
    const res = await fetch("/api/admin/lucky-draw", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Lucky Draw updated.");
      void loadOverview(true);
    } else {
      setMsg(json.error || "Action failed");
    }
  }

  async function verifyDonationAndIssueTicket(donationId: string) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            donations: prev.donations.map((d) =>
              d.id === donationId ? { ...d, status: "VERIFIED" } : d
            ),
          }
        : prev
    );
    setMsg("Verifying donation...");
    const res = await fetch("/api/admin/donations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ donationId }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Donation verified (${json.receiptNumber}).`);
      void loadOverview(true);
    } else {
      setMsg(json.error || "Failed to verify donation");
      void loadOverview(true);
    }
  }

  async function handleAddManualMember(e: React.FormEvent) {
    e.preventDefault();
    setSavingMember(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: mFullName,
          email: mEmail,
          phone: mPhone,
          city: mCity,
          state: mState || undefined,
          pincode: mPincode || undefined,
          address: mAddress || undefined,
          occupation: mOccupation || undefined,
          tier: mTier,
          amountInr: Number(mAmountInr),
          paymentType: mPaymentType,
          transactionId: mTransactionId || undefined,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg(
          `Member added (${json.memberCode}) • Card: ${json.cardNumber} • Receipt: ${json.receiptNumber}`
        );
        setShowAddMember(false);
        setMFullName("");
        setMEmail("");
        setMPhone("");
        setMCity("");
        setMState("");
        setMPincode("");
        setMAddress("");
        setMOccupation("");
        setMTransactionId("");
        void loadOverview(true);
      } else {
        setMsg(json.error || "Failed to add member");
      }
    } finally {
      setSavingMember(false);
    }
  }

  async function handleAddManualDonation(e: React.FormEvent) {
    e.preventDefault();
    setSavingDonation(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName: dDonorName,
          donorEmail: dDonorEmail,
          donorPhone: dDonorPhone || undefined,
          amountInr: Number(dAmountInr),
          purpose: dPurpose,
          projectId: dProjectId || undefined,
          paymentType: dPaymentType,
          transactionId: dTransactionId || undefined,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg(`Donation recorded (${json.receiptNumber}) via ${dPaymentType}.`);
        setShowAddDonation(false);
        setDDonorName("");
        setDDonorEmail("");
        setDDonorPhone("");
        setDTransactionId("");
        void loadOverview(true);
      } else {
        setMsg(json.error || "Failed to record donation");
      }
    } finally {
      setSavingDonation(false);
    }
  }

  async function deleteRecord(
    type:
      | "PHOTO"
      | "EVENT"
      | "EVENT_REGISTRATION"
      | "CAMPAIGN"
      | "PROJECT"
      | "DONATION"
      | "DONOR"
      | "MEMBER"
      | "MEMBERSHIP"
      | "VOLUNTEER"
      | "WOMEN_CASE"
      | "COURSE"
      | "ANNOUNCEMENT"
      | "CONTACT_MESSAGE",
    id: string,
    label: string
  ) {
    if (!window.confirm(`Delete "${label}"? This action cannot be undone.`)) {
      return;
    }

    // Optimistically remove from UI immediately for instant feedback
    if (type === "DONOR" && selectedDonorId === id) {
      setSelectedDonorId(null);
    }
    if (type === "MEMBER" && selectedMemberId === id) {
      setSelectedMemberId(null);
    }
    setData((prev) => {
      if (!prev) return prev;
      switch (type) {
        case "PHOTO":
          return { ...prev, gallery: prev.gallery.filter((g) => g.id !== id) };
        case "EVENT":
          return { ...prev, events: prev.events.filter((e) => e.id !== id) };
        case "EVENT_REGISTRATION":
          return {
            ...prev,
            events: prev.events.map((ev) => ({
              ...ev,
              registrations: ev.registrations.filter((r) => r.id !== id),
            })),
          };
        case "CAMPAIGN":
          return { ...prev, campaigns: (prev.campaigns ?? []).filter((c) => c.id !== id) };
        case "PROJECT":
          return { ...prev, projects: prev.projects.filter((p) => p.id !== id) };
        case "DONATION":
          return { ...prev, donations: prev.donations.filter((d) => d.id !== id) };
        case "DONOR":
          return { ...prev, donorMembers: prev.donorMembers.filter((d) => d.id !== id) };
        case "MEMBER":
          return { ...prev, members: prev.members.filter((m) => m.id !== id) };
        case "MEMBERSHIP":
          return {
            ...prev,
            memberships: prev.memberships.filter((m) => m.id !== id),
            members: prev.members.map((mem) => ({
              ...mem,
              memberships: mem.memberships.filter((m) => m.id !== id),
            })),
          };
        case "VOLUNTEER":
          return { ...prev, volunteers: prev.volunteers.filter((v) => v.id !== id) };
        case "WOMEN_CASE":
          return { ...prev, womenCases: prev.womenCases.filter((w) => w.id !== id) };
        case "COURSE":
          return { ...prev, courses: prev.courses.filter((c) => c.id !== id) };
        case "ANNOUNCEMENT":
          return { ...prev, announcements: prev.announcements.filter((a) => a.id !== id) };
        case "CONTACT_MESSAGE":
          return {
            ...prev,
            contactMessages: (prev.contactMessages ?? []).filter((m) => m.id !== id),
          };
        default:
          return prev;
      }
    });
    setMsg(`Deleted "${label}".`);

    const res = await fetch("/api/admin/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id }),
    });
    if (res.ok) {
      void loadOverview(true);
    } else {
      const json = await res.json().catch(() => ({}));
      setMsg(json.error || `Failed to delete ${label}`);
      void loadOverview(true);
    }
  }

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    setSavingAdmin(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newAdminName,
          email: newAdminEmail,
          phone: newAdminPhone || undefined,
          password: newAdminPassword,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg(`New admin account created for ${json.user.email}.`);
        setShowAddAdmin(false);
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPhone("");
        setNewAdminPassword("");
        void loadOverview(true);
      } else {
        setMsg(json.error || "Failed to create admin");
      }
    } finally {
      setSavingAdmin(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: curPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg("Admin password updated successfully.");
        setShowChangePassword(false);
        setCurPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setMsg(json.error || "Failed to update password");
      }
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut().catch(() => {});
    }
    router.push("/admin/login");
  }

  async function handleSaveEventEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingEvent) return;
    setSavingEventEdit(true);
    setMsg(null);
    const payload = {
      action: "UPDATE_EVENT" as const,
      id: editingEvent.id,
      title: editingEvent.title,
      location: editingEvent.location,
      startDate: editingEvent.startDate,
      capacity: editingEvent.capacity ? Number(editingEvent.capacity) : null,
      imageUrl: editingEvent.imageUrl || null,
      description: editingEvent.description,
      status: editingEvent.status,
    };
    setData((prev) =>
      prev
        ? {
            ...prev,
            events: prev.events.map((ev) =>
              ev.id === editingEvent.id
                ? {
                    ...ev,
                    title: payload.title,
                    location: payload.location,
                    startDate: payload.startDate,
                    capacity: payload.capacity,
                    imageUrl: payload.imageUrl,
                    description: payload.description,
                    status: payload.status,
                  }
                : ev
            ),
          }
        : prev
    );
    setEditingEvent(null);
    setMsg("Event updated.");

    try {
      const res = await fetch("/api/admin/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        void loadOverview(true);
      } else {
        const json = await res.json().catch(() => ({}));
        setMsg(json.error || "Failed to update event.");
        void loadOverview(true);
      }
    } finally {
      setSavingEventEdit(false);
    }
  }

  async function handleSaveMediaEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMedia) return;
    setSavingMediaEdit(true);
    setMsg(null);
    const payload = {
      id: editingMedia.id,
      title: editingMedia.title,
      category: editingMedia.category,
      caption: editingMedia.caption || null,
      ...(editingMedia.mediaUrl ? { mediaUrl: editingMedia.mediaUrl } : {}),
    };
    setData((prev) =>
      prev
        ? {
            ...prev,
            gallery: prev.gallery.map((g) =>
              g.id === editingMedia.id
                ? {
                    ...g,
                    title: payload.title,
                    category: payload.category,
                    caption: payload.caption,
                    mediaUrl: editingMedia.mediaUrl || g.mediaUrl,
                  }
                : g
            ),
          }
        : prev
    );
    setEditingMedia(null);
    setMsg("Media details updated.");

    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        void loadOverview(true);
      } else {
        const json = await res.json().catch(() => ({}));
        setMsg(json.error || "Failed to update media item.");
        void loadOverview(true);
      }
    } finally {
      setSavingMediaEdit(false);
    }
  }

  async function toggleContactResolved(id: string, isResolved: boolean) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            contactMessages: (prev.contactMessages ?? []).map((m) =>
              m.id === id ? { ...m, isResolved } : m
            ),
          }
        : prev
    );
    setMsg(isResolved ? "Message marked as resolved." : "Message reopened.");
    const res = await fetch("/api/admin/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isResolved }),
    });
    if (res.ok) {
      void loadOverview(true);
    } else {
      setMsg("Failed to update contact message.");
      void loadOverview(true);
    }
  }

  const primaryTabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> =
    [
      { id: "overview", label: "Overview", icon: Activity },
      { id: "memberships", label: "Memberships", icon: ShieldCheck },
      { id: "donors", label: "Donor Members", icon: UserCheck },
      { id: "volunteers", label: "Volunteers", icon: Award },
      { id: "womenSafety", label: "Women Safety", icon: ShieldAlert },
      { id: "donations", label: "Donations", icon: HeartHandshake },
      { id: "projects", label: "Projects", icon: TreePine },
      { id: "events", label: "Events", icon: CalendarDays },
      { id: "media", label: "Media", icon: ImageIcon },
      { id: "academy", label: "AYKON Academy", icon: BookOpen },
      { id: "announcements", label: "Announcements", icon: Megaphone },
      { id: "messages", label: "Contact Messages", icon: Mail },
      { id: "users", label: "All Users", icon: Users },
    ];

  const activeLabel =
    primaryTabs.find((t) => t.id === tab)?.label ||
    (tab === "audit" ? "Audit Logs" : "Overview");

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-5">
      <div className="space-y-5 overflow-y-auto">
        <div className="flex items-center justify-between px-2">
          <img
            src="/logo.png"
            alt="AYKON Foundation Trust (R)"
            className="mx-auto h-24 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#1b4332] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {primaryTabs.map((tItem) => {
            const Icon = tItem.icon;
            const isActive = tab === tItem.id;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => {
                  setTab(tItem.id);
                  setMsg(null);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "border-l-4 border-[#1b4332] bg-[#e9f5ec] font-bold text-[#133124]"
                    : "text-[#1b4332] hover:bg-[#f7fcf8]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#e8ece7] pt-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#40916c]">
            Governance
          </p>
          <div className="mt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                setTab("audit");
                setMsg(null);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                tab === "audit"
                  ? "border-l-4 border-[#1b4332] bg-[#e9f5ec] font-bold text-[#133124]"
                  : "text-[#1b4332] hover:bg-[#f7fcf8]"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Audit Log</span>
            </button>
            {data?.currentAdmin && (
              <div className="mt-2 rounded-xl border border-[#dcece3] bg-[#f7fcf8] px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-bold text-[#133124]">
                    {data.currentAdmin.fullName}
                  </p>
                  <span className="shrink-0 rounded-full bg-[#1b4332] px-2 py-0.5 text-[10px] font-bold text-white">
                    {data.currentAdmin.role}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#2d6a4f]">
                  {data.currentAdmin.email}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#1b4332] transition hover:bg-[#f7fcf8]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Summary Card (matching reference sidebar) */}
      <div className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3.5 text-xs">
        <div className="flex items-center justify-between py-1">
          <span className="text-[#1b4332]">Members</span>
          <span className="font-bold text-[#133124]">{data?.stats.totalMembers ?? 0}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Volunteers</span>
          <span className="font-bold text-[#133124]">{data?.stats.totalVolunteers ?? 0}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Pending</span>
          <span className="font-bold text-[#133124]">
            {data?.stats.pendingApplications ?? 0}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7fcf8] text-[#133124]">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#dcece3] bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#133124]/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-64 border-r border-[#dcece3] bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#e5f0e8] bg-white px-4 py-3.5 sm:px-8 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dcece3] px-3 py-2 text-xs font-bold text-[#133124]"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <span className="text-sm font-extrabold text-[#133124]">{activeLabel}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] bg-[#f7fcf8] px-3 py-1.5 text-xs font-bold text-[#1b4332]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
                AYKON FOUNDATION TRUST (R)
              </p>
              <h1 className="text-2xl font-extrabold text-[#133124]">{activeLabel}</h1>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-[#dcece3] bg-white px-4 py-2 text-xs font-bold text-[#1b4332] shadow-sm hover:bg-[#e9f5ec] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>

          {msg && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              <span>{msg}</span>
              <button
                type="button"
                onClick={() => setMsg(null)}
                className="rounded-lg p-1 text-[#1b4332] hover:bg-[#dcece3]"
                aria-label="Dismiss message"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {loading || !data ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-base font-bold text-[#133124]">
                Loading AYKON administration database...
              </p>
              <p className="mt-1 text-xs text-[#1b4332]">
                Preparing members, volunteers, donations, and project records
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2 border-b border-[#f0f7f2] pb-4">
                    <div className="h-3 w-24 animate-pulse rounded bg-[#e9f5ec]" />
                    <div className="h-4 w-44 animate-pulse rounded bg-[#f0f7f2]" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
            {tab === "overview" && (() => {
              const barMetrics = [
                { label: "Members", value: data.stats.totalMembers, color: "bg-[#133124]" },
                { label: "Volunteers", value: data.stats.totalVolunteers, color: "bg-[#1b4332]" },
                { label: "Projects", value: data.stats.activeProjects, color: "bg-[#2d6a4f]" },
                { label: "Events", value: data.stats.upcomingEvents, color: "bg-[#40916c]" },
                { label: "Pending", value: data.stats.pendingApplications, color: "bg-[#52b788]" },
                { label: "Safety Cases", value: data.womenCases.length, color: "bg-[#74c69d]" },
              ];
              const maxMetric = Math.max(1, ...barMetrics.map((m) => m.value));
              const totalDonCount = data.donations.length;
              const verifiedPct =
                totalDonCount > 0
                  ? Math.round((data.stats.verifiedDonationsCount / totalDonCount) * 100)
                  : 0;

              const kpis: Array<{
                label: string;
                value: string | number;
                sub: string;
                icon: React.ComponentType<{ className?: string }>;
                targetTab: AdminTab;
              }> = [
                {
                  label: "Total Members",
                  value: data.stats.totalMembers,
                  sub: "Registered trust members",
                  icon: Users,
                  targetTab: "memberships",
                },
                {
                  label: "Total Volunteers",
                  value: data.stats.totalVolunteers,
                  sub: "Field & event volunteers",
                  icon: Award,
                  targetTab: "volunteers",
                },
                {
                  label: "Verified Donations",
                  value: `₹${data.stats.totalDonationsInr.toLocaleString("en-IN")}`,
                  sub: `${data.stats.verifiedDonationsCount} verified contributions`,
                  icon: HeartHandshake,
                  targetTab: "donations",
                },
                {
                  label: "Active Projects",
                  value: data.stats.activeProjects,
                  sub: "Approved plantation drives",
                  icon: TreePine,
                  targetTab: "projects",
                },
                {
                  label: "Upcoming Events",
                  value: data.stats.upcomingEvents,
                  sub: "Scheduled community events",
                  icon: CalendarDays,
                  targetTab: "events",
                },
                {
                  label: "Pending Applications",
                  value: data.stats.pendingApplications,
                  sub: "Awaiting admin review",
                  icon: ShieldCheck,
                  targetTab: "memberships",
                },
              ];

              return (
                <div className="space-y-6">
                  {/* Executive Welcome Banner */}
                  <div className="relative overflow-hidden rounded-3xl bg-[#133124] p-6 text-white shadow-md sm:p-7">
                    <img
                      src="/image.png"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#133124]/90 via-[#1b4332]/75 to-[#133124]/60" />
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-extrabold sm:text-2xl">
                          Welcome back, {data.currentAdmin?.fullName || "Administrator"}
                        </h2>
                        <p className="mt-1 text-xs text-[#cfe5d7]">
                          Monitor real-time trust metrics, donations, memberships, and community drives.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTab("donations");
                            setShowAddDonation(true);
                          }}
                          className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#133124] shadow-sm transition hover:bg-[#e9f5ec]"
                        >
                          + Add Donation
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTab("memberships");
                            setShowAddMember(true);
                          }}
                          className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                        >
                          + Add Member
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab("events")}
                          className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                        >
                          Publish Event
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interactive KPI Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {kpis.map((kpi) => {
                      const Icon = kpi.icon;
                      return (
                        <button
                          key={kpi.label}
                          type="button"
                          onClick={() => setTab(kpi.targetTab)}
                          className="group flex items-start justify-between rounded-2xl border border-[#dcece3] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#40916c] hover:shadow-md"
                        >
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#40916c]">
                              {kpi.label}
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-[#133124] sm:text-3xl">
                              {kpi.value}
                            </p>
                            <p className="mt-1 text-[11px] text-[#2d6a4f]">{kpi.sub}</p>
                          </div>
                          <div className="rounded-2xl bg-[#e9f5ec] p-3 text-[#1b4332] transition group-hover:bg-[#1b4332] group-hover:text-white">
                            <Icon className="h-5 w-5" />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Graphs Row */}
                  <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                    {/* Vertical Bar Graph */}
                    <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-extrabold text-[#133124]">
                            Platform Activity Overview
                          </h2>
                          <p className="text-xs text-[#2d6a4f]">
                            Live distribution across members, volunteers, projects, events, and cases
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#40916c]" />
                          Live DB
                        </span>
                      </div>

                      <div className="relative mt-8 grid h-52 grid-cols-6 items-end gap-3 border-b border-[#dcece3] pb-2 sm:gap-5">
                        {barMetrics.map((m) => {
                          const heightPct =
                            m.value > 0 ? Math.max(14, Math.round((m.value / maxMetric) * 100)) : 6;
                          return (
                            <div
                              key={m.label}
                              className="group flex h-full flex-col items-center justify-end gap-2"
                            >
                              <span className="text-xs font-extrabold text-[#133124]">
                                {m.value}
                              </span>
                              <div className="flex h-36 w-full max-w-[46px] items-end rounded-t-xl bg-[#f4f9f4] p-1">
                                <div
                                  className={`w-full rounded-t-lg transition-all duration-500 group-hover:opacity-90 ${m.color}`}
                                  style={{ height: `${heightPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-2.5 grid grid-cols-6 gap-3 text-center sm:gap-5">
                        {barMetrics.map((m) => (
                          <span
                            key={m.label}
                            className="truncate text-[11px] font-semibold text-[#1b4332]"
                          >
                            {m.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Donations & Verification Summary */}
                    <div className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div>
                        <h2 className="text-base font-extrabold text-[#133124]">
                          Donations &amp; Verification
                        </h2>
                        <p className="text-xs text-[#2d6a4f]">
                          Server-verified contribution &amp; impact summary
                        </p>

                        <div className="mt-6 flex items-center gap-4">
                          <div
                            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                            style={{
                              background: `conic-gradient(#1b4332 ${verifiedPct * 3.6}deg, #e9f5ec 0deg)`,
                            }}
                          >
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#133124]">
                              {verifiedPct}%
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1b4332]">Verified Ratio</p>
                            <p className="text-lg font-extrabold text-[#133124]">
                              ₹{data.stats.totalDonationsInr.toLocaleString("en-IN")}
                            </p>
                            <p className="text-[11px] text-[#2d6a4f]">
                              {data.stats.verifiedDonationsCount} verified of {totalDonCount} total
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 space-y-2 border-t border-[#e9f5ec] pt-4 text-xs">
                          <div className="flex justify-between">
                            <span className="text-[#1b4332]">Donor Accounts</span>
                            <span className="font-bold text-[#133124]">
                              {data.donorMembers?.length ?? 0}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#1b4332]">Women Safety Cases</span>
                            <span className="font-bold text-[#133124]">
                              {data.womenCases.length}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setTab("donations")}
                          className="rounded-full bg-[#1b4332] px-4 py-2 text-[11px] font-bold text-white transition hover:bg-[#133124]"
                        >
                          View Donations
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab("donors")}
                          className="rounded-full border border-[#dcece3] px-4 py-2 text-[11px] font-bold text-[#1b4332] transition hover:bg-[#f7fcf8]"
                        >
                          Donor Profiles
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity Snapshot */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-[#133124]">
                          Recent Donations
                        </h3>
                        <button
                          type="button"
                          onClick={() => setTab("donations")}
                          className="text-xs font-bold text-[#1b4332] underline"
                        >
                          View all
                        </button>
                      </div>
                      {data.donations.length === 0 ? (
                        <p className="mt-4 text-xs text-[#2d6a4f]">
                          No donations recorded yet.
                        </p>
                      ) : (
                        <div className="mt-3 divide-y divide-[#f0f7f2] text-xs">
                          {data.donations.slice(0, 4).map((d) => (
                            <div
                              key={d.id}
                              className="flex items-center justify-between gap-2 py-2.5"
                            >
                              <div>
                                <p className="font-bold text-[#133124]">{d.donorName}</p>
                                <p className="text-[11px] text-[#2d6a4f]">
                                  {d.paymentType} • {d.purpose}
                                </p>
                              </div>
                              <span className="font-extrabold text-[#1b4332]">
                                ₹{Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-[#133124]">
                          Recent Audit Activity
                        </h3>
                        <button
                          type="button"
                          onClick={() => setTab("audit")}
                          className="text-xs font-bold text-[#1b4332] underline"
                        >
                          Full log
                        </button>
                      </div>
                      {data.auditLogs.length === 0 ? (
                        <p className="mt-4 text-xs text-[#2d6a4f]">
                          No audit logs recorded yet.
                        </p>
                      ) : (
                        <div className="mt-3 divide-y divide-[#f0f7f2] text-xs">
                          {data.auditLogs.slice(0, 4).map((log) => (
                            <div
                              key={log.id}
                              className="flex items-center justify-between gap-2 py-2.5"
                            >
                              <div>
                                <p className="font-bold text-[#133124]">{log.action}</p>
                                <p className="text-[11px] text-[#2d6a4f]">
                                  {log.entityType} • {log.actor?.email || "System"}
                                </p>
                              </div>
                              <span className="text-[11px] text-[#2d6a4f]">
                                {new Date(log.createdAt).toLocaleDateString("en-IN")}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {tab === "users" && (() => {
              const adminUsers = data.users.filter((u) => u.role === "ADMIN");
              return (
                <div className="space-y-6">
                  {data.currentAdmin && (
                    <div className="rounded-2xl border border-[#c6e5d3] bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <span className="inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                            Currently Signed-In Admin Profile
                          </span>
                          <h2 className="mt-2 text-lg font-extrabold text-[#133124]">
                            {data.currentAdmin.fullName}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#2d6a4f]">
                            {data.currentAdmin.email}
                            {data.currentAdmin.phone ? ` • ${data.currentAdmin.phone}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-full bg-[#1b4332] px-3 py-1 font-bold text-white">
                            {data.currentAdmin.role}
                          </span>
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            {data.currentAdmin.isActive ? "Active" : "Inactive"}
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowChangePassword(true)}
                            className="rounded-full border border-[#1b4332] px-3.5 py-1.5 font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                          >
                            Change Password
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dcece3] px-4 py-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#133124]">
                          Admin Users ({adminUsers.length})
                        </h3>
                        <p className="text-xs text-[#2d6a4f]">
                          Only administrator accounts are listed here.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddAdmin(true)}
                        className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]"
                      >
                        + Add New Admin
                      </button>
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold text-[#1b4332]">
                        <tr>
                          <th className="p-3">Name</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Role</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminUsers.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-[#2d6a4f]">
                              No admin users found.
                            </td>
                          </tr>
                        ) : (
                          adminUsers.map((u) => (
                            <tr key={u.id} className="border-b border-[#f0f7f2]">
                              <td className="p-3 font-semibold">
                                {u.fullName}
                                {data.currentAdmin?.id === u.id && (
                                  <span className="ml-2 rounded-full bg-[#e9f5ec] px-2 py-0.5 text-[10px] font-bold text-[#1b4332]">
                                    You
                                  </span>
                                )}
                              </td>
                              <td className="p-3">{u.email}</td>
                              <td className="p-3">
                                <select
                                  value={u.role}
                                  onChange={(e) => updateUser(u.id, { role: e.target.value })}
                                  className="rounded-lg border border-[#dcece3] px-2 py-1"
                                >
                                  <option value="ADMIN">ADMIN</option>
                                  <option value="MEMBER">MEMBER</option>
                                  <option value="VOLUNTEER">VOLUNTEER</option>
                                </select>
                              </td>
                              <td className="p-3">{u.isActive ? "Active" : "Deactivated"}</td>
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                                  className="rounded-full border border-[#dcece3] px-3 py-1 font-bold"
                                >
                                  {u.isActive ? "Deactivate" : "Activate"}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {showAddAdmin && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                      <form
                        onSubmit={handleCreateAdmin}
                        className="w-full max-w-md space-y-3 rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                      >
                        <div className="flex items-center justify-between border-b border-[#eef6f0] pb-3">
                          <div>
                            <h3 className="text-base font-extrabold text-[#133124]">
                              Create New Admin
                            </h3>
                            <p className="text-[11px] text-[#2d6a4f]">
                              Grants full Admin Console access.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowAddAdmin(false)}
                            className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                            aria-label="Close"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Full Name *"
                          value={newAdminName}
                          onChange={(e) => setNewAdminName(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Admin Email *"
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="tel"
                          placeholder="Phone (Optional)"
                          value={newAdminPhone}
                          onChange={(e) => setNewAdminPhone(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="Password (min 8 characters) *"
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowAddAdmin(false)}
                            className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingAdmin}
                            className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                          >
                            {savingAdmin ? "Creating..." : "Create Admin"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {showChangePassword && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                      <form
                        onSubmit={handleChangePassword}
                        className="w-full max-w-md space-y-3 rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                      >
                        <div className="flex items-center justify-between border-b border-[#eef6f0] pb-3">
                          <div>
                            <h3 className="text-base font-extrabold text-[#133124]">
                              Change Admin Password
                            </h3>
                            <p className="text-[11px] text-[#2d6a4f]">
                              Updating password for {data.currentAdmin?.email}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowChangePassword(false)}
                            className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                            aria-label="Close"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        <input
                          type="password"
                          required
                          placeholder="Current Password *"
                          value={curPassword}
                          onChange={(e) => setCurPassword(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="New Password (min 8 characters) *"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="Confirm New Password *"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowChangePassword(false)}
                            className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingPassword}
                            className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                          >
                            {savingPassword ? "Updating..." : "Update Password"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              );
            })()}

            {tab === "memberships" && (() => {
              const inferPaymentType = (notes?: string | null) => {
                const lower = (notes ?? "").toLowerCase();
                if (lower.includes("pay later") || lower.includes("cash in hand (pending)")) {
                  return "Cash in Hand (Pending)";
                }
                if (lower.includes("cash")) return "Cash in Hand";
                if (lower.includes("upi")) return "UPI";
                if (lower.includes("bank")) return "Bank Transfer";
                return "Online";
              };

              const donationByRef = new Map(
                (data.donations ?? []).map((d) => [d.referenceCode, d])
              );
              const isFailedMembership = (m: { status: string; notes?: string | null }) => {
                if (m.status === "REJECTED") return true;
                const refMatch = m.notes?.match(/Ref:\s*(AYK-MEMPAY-[A-Z0-9-]+)/);
                if (refMatch?.[1]) {
                  const linked = donationByRef.get(refMatch[1]);
                  if (linked?.status === "FAILED") return true;
                }
                return false;
              };

              const allMembers = data.members ?? [];
              const activeMembers = allMembers.filter((mem) => {
                const hasNonFailedPlan = mem.memberships.some((m) => !isFailedMembership(m));
                return (
                  mem.status !== "REJECTED" &&
                  (mem.memberships.length === 0 || hasNonFailedPlan)
                );
              });
              const failedApplications = (data.memberships ?? []).filter(isFailedMembership);
              const pendingApplications = (data.memberships ?? []).filter(
                (m) => m.status !== "APPROVED" && !isFailedMembership(m)
              );

              const activeMember = selectedMemberId
                ? allMembers.find((m) => m.id === selectedMemberId) ?? null
                : null;

              if (activeMember) {
                const validPlans = activeMember.memberships.filter(
                  (m) => !isFailedMembership(m)
                );
                const primaryPlan =
                  validPlans.find((m) => m.status === "APPROVED") ?? validPlans[0] ?? null;

                return (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedMemberId(null)}
                        className="rounded-full border border-[#1b4332] px-4 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                      >
                        ← Back to All Members
                      </button>
                      <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                        {activeMember.memberCode}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#dcece3] bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-[#133124]">
                            {activeMember.user.fullName}
                          </h2>
                          <p className="mt-1 text-xs text-[#2d6a4f]">
                            {activeMember.user.email}
                            {activeMember.user.phone ? ` • ${activeMember.user.phone}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            {primaryPlan ? `${primaryPlan.tier}` : "No Active Plan"}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 font-bold ${
                              activeMember.status === "APPROVED"
                                ? "bg-[#e9f5ec] text-[#1b4332]"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {activeMember.status}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 border-t border-[#eef6f0] pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Member Code</p>
                          <p className="mt-0.5 font-mono font-bold text-[#133124]">
                            {activeMember.memberCode}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">City / State / Pincode</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {[activeMember.city, activeMember.state].filter(Boolean).join(", ") || "—"}
                            {activeMember.pincode ? ` - ${activeMember.pincode}` : ""}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Address</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {activeMember.address || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Active Card / Joined</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {primaryPlan?.cardNumber ?? "Pending"} •{" "}
                            {new Date(activeMember.joinedAt ?? activeMember.createdAt).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#dcece3] bg-white p-6">
                      <h3 className="text-sm font-extrabold text-[#133124]">
                        Membership Plans for {activeMember.user.fullName} ({validPlans.length})
                      </h3>
                      {validPlans.length === 0 ? (
                        <p className="mt-3 text-xs text-[#2d6a4f]">
                          No active or pending membership plans in this profile.
                        </p>
                      ) : (
                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[700px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#dcece3] text-[#1b4332]">
                                <th className="py-2.5 pr-3 font-bold">Tier</th>
                                <th className="py-2.5 pr-3 font-bold">Card No.</th>
                                <th className="py-2.5 pr-3 font-bold">Payment Type</th>
                                <th className="py-2.5 pr-3 font-bold">Notes / Payment</th>
                                <th className="py-2.5 pr-3 font-bold">Status</th>
                                <th className="py-2.5 font-bold">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eef6f0]">
                              {validPlans.map((m) => {
                                const pType = inferPaymentType(m.notes);
                                return (
                                <tr key={m.id} className="hover:bg-[#f7fcf8]">
                                  <td className="py-3 pr-3 font-bold text-[#133124]">{m.tier}</td>
                                  <td className="py-3 pr-3 font-mono text-[#2d6a4f]">
                                    {m.cardNumber || "—"}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        pType === "Cash in Hand (Pending)" && m.status === "PENDING"
                                          ? "bg-amber-100 text-amber-800"
                                          : "bg-[#e9f5ec] text-[#1b4332]"
                                      }`}
                                    >
                                      {pType}
                                    </span>
                                  </td>
                                  <td className="py-3 pr-3 text-[#1b4332]">
                                    {m.notes || "—"}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        m.status === "APPROVED"
                                          ? "bg-[#e9f5ec] text-[#1b4332]"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {m.status}
                                    </span>
                                  </td>
                                  <td className="py-3">
                                    <div className="flex flex-wrap gap-1.5">
                                      {m.status !== "APPROVED" && (
                                        <button
                                          type="button"
                                          onClick={() => decideApplication("MEMBERSHIP", m.id, "APPROVED")}
                                          className="rounded-full bg-[#1b4332] px-3 py-1 text-[11px] font-bold text-white"
                                        >
                                          Approve
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => decideApplication("MEMBERSHIP", m.id, "REJECTED")}
                                        className="rounded-full border border-red-300 px-3 py-1 text-[11px] font-bold text-red-700"
                                      >
                                        Reject
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteRecord(
                                            "MEMBERSHIP",
                                            m.id,
                                            `${activeMember.user.fullName} (${m.tier})`
                                          )
                                        }
                                        className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const q = memberSearch.trim().toLowerCase();
              const filteredMembers = activeMembers.filter((mem) => {
                const validPlans = mem.memberships.filter((m) => !isFailedMembership(m));
                const latestPlan =
                  validPlans.find((m) => m.status === "APPROVED") ?? validPlans[0];
                const memPaymentType = latestPlan ? inferPaymentType(latestPlan.notes) : "Online";
                if (memberPaymentFilter !== "ALL" && memPaymentType !== memberPaymentFilter) {
                  return false;
                }
                if (memberStatusFilter !== "ALL" && mem.status !== memberStatusFilter) {
                  return false;
                }
                if (!q) return true;
                return (
                  mem.user.fullName.toLowerCase().includes(q) ||
                  mem.user.email.toLowerCase().includes(q) ||
                  mem.memberCode.toLowerCase().includes(q) ||
                  (mem.user.phone ?? "").toLowerCase().includes(q) ||
                  (mem.city ?? "").toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMemberSubTab("members")}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        memberSubTab === "members"
                          ? "bg-[#1b4332] text-white"
                          : "border border-[#dcece3] bg-white text-[#1b4332] hover:bg-[#f7fcf8]"
                      }`}
                    >
                      AYKON Members ({activeMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMemberSubTab("failed")}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        memberSubTab === "failed"
                          ? "bg-red-700 text-white"
                          : "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                      }`}
                    >
                      Failed / Rejected ({failedApplications.length})
                    </button>
                  </div>

                  {memberSubTab === "members" ? (
                    <>
                      <div className="rounded-2xl border border-[#dcece3] bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h2 className="text-base font-extrabold text-[#133124]">
                              AYKON Members ({filteredMembers.length})
                            </h2>
                            <p className="text-xs text-[#2d6a4f]">
                              Click View in front of any member to open their profile and membership history. Rejected payments are excluded.
                            </p>
                          </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          placeholder="Search name, code, email, phone, city..."
                          className="w-full rounded-xl border border-[#c6e5d3] px-3 py-2 text-xs sm:w-56"
                        />
                        <button
                          type="button"
                          onClick={() => setMemberSearch((s) => s.trim())}
                          className="rounded-xl border border-[#1b4332] px-3.5 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                        >
                          Search
                        </button>
                        <select
                          value={memberPaymentFilter}
                          onChange={(e) => setMemberPaymentFilter(e.target.value)}
                          className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="ALL">All Payment Types</option>
                          <option value="Cash in Hand (Pending)">Cash in Hand (Pending)</option>
                          <option value="Cash in Hand">Cash in Hand</option>
                          <option value="Online">Online</option>
                          <option value="UPI">UPI</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                        </select>
                        <select
                          value={memberStatusFilter}
                          onChange={(e) => setMemberStatusFilter(e.target.value)}
                          className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="ALL">All Statuses</option>
                          <option value="APPROVED">Approved</option>
                          <option value="PENDING">Pending</option>
                          <option value="INFO_REQUESTED">Info Requested</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowAddMember(true)}
                          className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]"
                        >
                          + Add Member
                        </button>
                      </div>
                    </div>

                    {showAddMember && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <form
                          onSubmit={handleAddManualMember}
                          className="max-h-[90vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-[#eef6f0] pb-3">
                            <div>
                              <h3 className="text-base font-extrabold text-[#133124]">
                                Add Member Manually
                              </h3>
                              <p className="text-[11px] text-[#2d6a4f]">
                                Record member details, plan, and Cash in Hand or Online payment.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowAddMember(false)}
                              className="rounded-lg p-1.5 text-[#1b4332] hover:bg-[#e9f5ec]"
                              aria-label="Close modal"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              required
                              placeholder="Full Name *"
                              value={mFullName}
                              onChange={(e) => setMFullName(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                            <input
                              type="email"
                              required
                              placeholder="Email *"
                              value={mEmail}
                              onChange={(e) => setMEmail(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                            <input
                              type="tel"
                              required
                              placeholder="Phone Number *"
                              value={mPhone}
                              onChange={(e) => setMPhone(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-4">
                            <input
                              type="text"
                              required
                              placeholder="City *"
                              value={mCity}
                              onChange={(e) => setMCity(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder="State"
                              value={mState}
                              onChange={(e) => setMState(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder="Pincode"
                              value={mPincode}
                              onChange={(e) => setMPincode(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder="Occupation"
                              value={mOccupation}
                              onChange={(e) => setMOccupation(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Address"
                            value={mAddress}
                            onChange={(e) => setMAddress(e.target.value)}
                            className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                          />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <select
                              value={mTier}
                              onChange={(e) => {
                                const nextTier = e.target.value as
                                  | "NATUREPRENEUR"
                                  | "GREEN_PATRON"
                                  | "EARTH_GUARDIAN"
                                  | "LEGACY_AMBASSADOR"
                                  | "GLOBAL_NATURE_LEADER";
                                setMTier(nextTier);
                                const defaults = {
                                  NATUREPRENEUR: 1000,
                                  GREEN_PATRON: 10000,
                                  EARTH_GUARDIAN: 100000,
                                  LEGACY_AMBASSADOR: 1000000,
                                  GLOBAL_NATURE_LEADER: 10000000,
                                };
                                setMAmountInr(defaults[nextTier]);
                              }}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 font-semibold"
                            >
                              <option value="NATUREPRENEUR">AYKON Naturepreneur (₹1,000)</option>
                              <option value="GREEN_PATRON">AYKON Green Patron (₹10,000)</option>
                              <option value="EARTH_GUARDIAN">AYKON Earth Guardian (₹1,00,000)</option>
                              <option value="LEGACY_AMBASSADOR">AYKON Legacy Ambassador (₹10,00,000)</option>
                              <option value="GLOBAL_NATURE_LEADER">AYKON Global Nature Leader (₹1,00,00,000)</option>
                            </select>
                            <input
                              type="number"
                              required
                              min={1}
                              placeholder="Amount (INR) *"
                              value={mAmountInr}
                              onChange={(e) => setMAmountInr(Number(e.target.value))}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 font-bold"
                            />
                            <select
                              value={mPaymentType}
                              onChange={(e) =>
                                setMPaymentType(
                                  e.target.value as
                                    | "Cash in Hand"
                                    | "Online"
                                    | "UPI"
                                    | "Bank Transfer"
                                )
                              }
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 font-semibold"
                            >
                              <option value="Cash in Hand">Cash in Hand</option>
                              <option value="Online">Online Payment</option>
                              <option value="UPI">UPI</option>
                              <option value="Bank Transfer">Bank Transfer</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Transaction ID / Ref (optional)"
                              value={mTransactionId}
                              onChange={(e) => setMTransactionId(e.target.value)}
                              className="rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => setShowAddMember(false)}
                              className="rounded-full border border-[#dcece3] bg-white px-4 py-2 font-bold text-[#1b4332]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={savingMember}
                              className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                            >
                              {savingMember ? "Saving..." : "Save Member & Issue Card"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {filteredMembers.length === 0 ? (
                      <p className="mt-4 text-xs text-[#2d6a4f]">
                        No members found.
                      </p>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#dcece3] text-[#1b4332]">
                              <th className="py-2.5 pr-3 font-bold">Action</th>
                              <th className="py-2.5 pr-3 font-bold">Member Code</th>
                              <th className="py-2.5 pr-3 font-bold">Name</th>
                              <th className="py-2.5 pr-3 font-bold">Contact</th>
                              <th className="py-2.5 pr-3 font-bold">Location</th>
                              <th className="py-2.5 pr-3 font-bold">Plan / Card</th>
                              <th className="py-2.5 pr-3 font-bold">Payment Type</th>
                              <th className="py-2.5 pr-3 font-bold">Status</th>
                              <th className="py-2.5 font-bold">Joined</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#eef6f0]">
                            {filteredMembers.map((mem) => {
                              const validPlans = mem.memberships.filter(
                                (m) => !isFailedMembership(m)
                              );
                              const latestPlan =
                                validPlans.find((m) => m.status === "APPROVED") ?? validPlans[0];
                              return (
                                <tr key={mem.id} className="hover:bg-[#f7fcf8]">
                                  <td className="py-3 pr-3">
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedMemberId(mem.id)}
                                        className="rounded-full bg-[#1b4332] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#133124]"
                                      >
                                        View
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteRecord("MEMBER", mem.id, mem.user.fullName)
                                        }
                                        className="rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                  <td className="py-3 pr-3 font-mono font-bold text-[#133124]">
                                    {mem.memberCode}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <p className="font-bold text-[#133124]">{mem.user.fullName}</p>
                                    {mem.occupation && (
                                      <p className="text-[11px] text-[#2d6a4f]">{mem.occupation}</p>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <p>{mem.user.email}</p>
                                    {mem.user.phone && (
                                      <p className="text-[11px] text-[#2d6a4f]">{mem.user.phone}</p>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <p>
                                      {[mem.city, mem.state].filter(Boolean).join(", ") || "—"}
                                      {mem.pincode ? ` - ${mem.pincode}` : ""}
                                    </p>
                                    {mem.address && (
                                      <p className="max-w-[220px] truncate text-[11px] text-[#2d6a4f]">
                                        {mem.address}
                                      </p>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3">
                                    {latestPlan ? (
                                      <div>
                                        <span className="font-semibold text-[#133124]">
                                          {latestPlan.tier}
                                        </span>
                                        {latestPlan.cardNumber && (
                                          <p className="text-[11px] text-[#2d6a4f]">
                                            {latestPlan.cardNumber}
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#2d6a4f]">Plan Pending</span>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3">
                                    {latestPlan ? (
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                          inferPaymentType(latestPlan.notes) ===
                                            "Cash in Hand (Pending)" &&
                                          latestPlan.status === "PENDING"
                                            ? "bg-amber-100 text-amber-800"
                                            : "bg-[#e9f5ec] text-[#1b4332]"
                                        }`}
                                      >
                                        {inferPaymentType(latestPlan.notes)}
                                      </span>
                                    ) : (
                                      <span className="text-[#2d6a4f]">—</span>
                                    )}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        mem.status === "APPROVED"
                                          ? "bg-[#e9f5ec] text-[#1b4332]"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {mem.status}
                                    </span>
                                  </td>
                                  <td className="py-3 text-[#2d6a4f]">
                                    {new Date(mem.joinedAt ?? mem.createdAt).toLocaleDateString()}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Section 3: Pending & Info-Requested Membership Plan Applications (Approved members are already in AYKON Members above) */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-[#133124]">
                      Pending Membership Applications ({pendingApplications.length})
                    </h3>
                    {pendingApplications.length === 0 ? (
                      <div className="rounded-2xl border border-[#dcece3] bg-white p-5 text-xs text-[#2d6a4f]">
                        No pending membership plan applications.
                      </div>
                    ) : (
                      pendingApplications.map((m) => (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold">
                                {m.member.user.fullName} ({m.member.memberCode})
                              </p>
                              {m.status === "PENDING" &&
                                m.notes?.toLowerCase().includes("cash") && (
                                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    Payment Pending (Cash)
                                  </span>
                                )}
                            </div>
                            <p className="text-[#1b4332]">
                              {m.member.user.email} • Tier: {m.tier} • Status: <strong>{m.status}</strong>
                            </p>
                            {m.notes && (
                              <p className="mt-0.5 text-[11px] text-[#2d6a4f]">{m.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => decideApplication("MEMBERSHIP", m.id, "APPROVED")}
                              className="rounded-full bg-[#1b4332] px-4 py-1.5 font-bold text-white"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                decideApplication("MEMBERSHIP", m.id, "INFO_REQUESTED", {
                                  remarks: "Please update your address/pincode details.",
                                })
                              }
                              className="rounded-full border border-[#40916c] px-4 py-1.5 font-bold text-[#40916c]"
                            >
                              Request Info
                            </button>
                            <button
                              type="button"
                              onClick={() => decideApplication("MEMBERSHIP", m.id, "REJECTED")}
                              className="rounded-full border border-red-300 px-4 py-1.5 font-bold text-red-700"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                deleteRecord(
                                  "MEMBERSHIP",
                                  m.id,
                                  `${m.member.user.fullName} (${m.tier})`
                                )
                              }
                              className="rounded-full border border-red-200 px-4 py-1.5 font-bold text-red-700 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-red-200 bg-white p-5">
                      <h2 className="text-base font-extrabold text-red-800">
                        Failed / Rejected Membership Payments ({failedApplications.length})
                      </h2>
                      <p className="mt-1 text-xs text-red-700">
                        Rejected or failed membership payments are isolated here and excluded from AYKON Members &amp; Member Profiles.
                      </p>
                      {failedApplications.length === 0 ? (
                        <p className="mt-4 text-xs text-[#2d6a4f]">
                          No failed or rejected membership payments.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {failedApplications.map((m) => (
                            <div
                              key={m.id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50/40 p-4 text-xs"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-bold text-[#133124]">
                                    {m.member.user.fullName} ({m.member.memberCode})
                                  </p>
                                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                                    FAILED / REJECTED
                                  </span>
                                </div>
                                <p className="text-[#1b4332]">
                                  {m.member.user.email} • Tier: {m.tier}
                                </p>
                                {m.notes && (
                                  <p className="mt-0.5 text-[11px] text-[#2d6a4f]">{m.notes}</p>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => decideApplication("MEMBERSHIP", m.id, "APPROVED")}
                                  className="rounded-full bg-[#1b4332] px-4 py-1.5 font-bold text-white"
                                >
                                  Re-Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteRecord(
                                      "MEMBERSHIP",
                                      m.id,
                                      `${m.member.user.fullName} (${m.tier})`
                                    )
                                  }
                                  className="rounded-full border border-red-200 px-4 py-1.5 font-bold text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {tab === "volunteers" && (() => {
              const selectedVolEvent = selectedVolunteerEventId
                ? data.events.find((ev) => ev.id === selectedVolunteerEventId) ?? null
                : null;

              return (
              <div className="space-y-6">
                {/* Events & Campaigns Volunteer Lists */}
                <div className="rounded-2xl border border-[#dcece3] bg-white p-5">
                  <div className="mb-4">
                    <h2 className="text-base font-extrabold text-[#133124]">
                      Events &amp; Campaigns — Volunteer Lists
                    </h2>
                    <p className="text-xs text-[#2d6a4f]">
                      Click View Volunteer List on any event or campaign to see joined volunteers or delete entries.
                    </p>
                  </div>

                  {selectedVolEvent ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef6f0] pb-3">
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedVolunteerEventId(null)}
                            className="mb-2 rounded-full border border-[#1b4332] px-3 py-1 text-[11px] font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                          >
                            ← Back to Events &amp; Campaigns
                          </button>
                          <h3 className="text-base font-extrabold text-[#133124]">
                            {selectedVolEvent.title} — Volunteers Joined ({selectedVolEvent.registrations.length})
                          </h3>
                          <p className="text-xs text-[#2d6a4f]">
                            {new Date(selectedVolEvent.startDate).toLocaleString("en-IN")}
                            {selectedVolEvent.location ? ` • ${selectedVolEvent.location}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            deleteRecord("EVENT", selectedVolEvent.id, selectedVolEvent.title);
                            setSelectedVolunteerEventId(null);
                          }}
                          className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                        >
                          Delete Event
                        </button>
                      </div>

                      {selectedVolEvent.registrations.length === 0 ? (
                        <p className="text-xs text-[#2d6a4f]">
                          No volunteers have joined this event yet.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[600px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#dcece3] text-[#1b4332]">
                                <th className="py-2 pr-3 font-bold">Volunteer Name</th>
                                <th className="py-2 pr-3 font-bold">Contact</th>
                                <th className="py-2 pr-3 font-bold">Role</th>
                                <th className="py-2 pr-3 font-bold">Attendance</th>
                                <th className="py-2 font-bold">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eef6f0]">
                              {selectedVolEvent.registrations.map((r) => (
                                <tr key={r.id}>
                                  <td className="py-2.5 pr-3 font-bold text-[#133124]">{r.name}</td>
                                  <td className="py-2.5 pr-3">
                                    <p>{r.email}</p>
                                    {r.phone && (
                                      <p className="text-[11px] text-[#2d6a4f]">{r.phone}</p>
                                    )}
                                  </td>
                                  <td className="py-2.5 pr-3">{r.roleType}</td>
                                  <td className="py-2.5 pr-3">
                                    <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1b4332]">
                                      {r.attendance}
                                    </span>
                                  </td>
                                  <td className="py-2.5">
                                    <div className="flex flex-wrap gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => markAttendance(r.id, "PRESENT")}
                                        className="rounded-full bg-[#1b4332] px-2.5 py-1 text-[11px] font-bold text-white"
                                      >
                                        Present
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => markAttendance(r.id, "ABSENT")}
                                        className="rounded-full border border-[#dcece3] px-2.5 py-1 text-[11px] font-bold"
                                      >
                                        Absent
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteRecord("EVENT_REGISTRATION", r.id, r.name)
                                        }
                                        className="rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.events.length === 0 && (data.campaigns ?? []).length === 0 ? (
                        <p className="text-xs text-[#2d6a4f]">No events or campaigns yet.</p>
                      ) : (
                        <>
                          {data.events.map((ev) => (
                            <div
                              key={ev.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-4 text-xs"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#133124]">{ev.title}</p>
                                <p className="text-[#1b4332]">
                                  Event • {new Date(ev.startDate).toLocaleDateString("en-IN")}
                                  {ev.location ? ` • ${ev.location}` : ""} •{" "}
                                  <strong>{ev.registrations.length}</strong> volunteers joined
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedVolunteerEventId(ev.id)}
                                  className="rounded-full bg-[#1b4332] px-3.5 py-1.5 font-bold text-white hover:bg-[#133124]"
                                >
                                  View Volunteer List ({ev.registrations.length})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteRecord("EVENT", ev.id, ev.title)}
                                  className="rounded-full border border-red-200 px-3.5 py-1.5 font-bold text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                          {(data.campaigns ?? []).map((c) => (
                            <div
                              key={c.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-4 text-xs"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#133124]">{c.title}</p>
                                <p className="text-[#1b4332]">Campaign • Status: {c.status}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteRecord("CAMPAIGN", c.id, c.title)}
                                className="rounded-full border border-red-200 px-3.5 py-1.5 font-bold text-red-700 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* All Registered Volunteer Accounts */}
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-[#133124]">
                    All Registered Volunteers ({data.volunteers.length})
                  </h3>
                {data.volunteers.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                  >
                    <div>
                      <p className="text-sm font-bold">
                        {v.user.fullName} ({v.volunteerCode})
                      </p>
                      <p className="text-[#1b4332]">
                        Skills: {v.skills.join(", ")} • Hours: {v.totalHours} • Status:{" "}
                        <strong>{v.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => decideApplication("VOLUNTEER", v.id, "APPROVED")}
                        className="rounded-full bg-[#1b4332] px-4 py-1.5 font-bold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          decideApplication("VOLUNTEER", v.id, "APPROVED", {
                            issueCertificate: true,
                            addHours: 4,
                          })
                        }
                        className="rounded-full bg-[#40916c] px-4 py-1.5 font-bold text-white"
                      >
                        +4h &amp; Issue Certificate
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          decideApplication("VOLUNTEER", v.id, "INFO_REQUESTED", {
                            remarks: "Please share your weekend availability.",
                          })
                        }
                        className="rounded-full border border-[#dcece3] px-4 py-1.5 font-bold"
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => decideApplication("VOLUNTEER", v.id, "REJECTED")}
                        className="rounded-full border border-red-300 px-4 py-1.5 font-bold text-red-700"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecord("VOLUNTEER", v.id, v.user.fullName)}
                        className="rounded-full border border-red-200 px-4 py-1.5 font-bold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                </div>
              </div>
              );
            })()}

            {tab === "womenSafety" && (() => {
              const allCases = data.womenCases ?? [];
              const pendingCount = allCases.filter((c) => c.status === "SUBMITTED").length;
              const reviewCount = allCases.filter((c) => c.status === "UNDER_REVIEW").length;
              const progressCount = allCases.filter((c) => c.status === "IN_PROGRESS").length;
              const resolvedCount = allCases.filter((c) => c.status === "RESOLVED").length;

              const q = womenSearch.trim().toLowerCase();
              const filteredCases = allCases.filter((wc) => {
                if (womenStatusFilter !== "ALL" && wc.status !== womenStatusFilter) {
                  return false;
                }
                if (!q) return true;
                return (
                  wc.caseCode.toLowerCase().includes(q) ||
                  wc.category.toLowerCase().includes(q) ||
                  wc.location.toLowerCase().includes(q) ||
                  wc.description.toLowerCase().includes(q) ||
                  wc.status.toLowerCase().includes(q) ||
                  wc.urgency.toLowerCase().includes(q) ||
                  (wc.reporterName ?? "").toLowerCase().includes(q) ||
                  (wc.reporterPhone ?? "").toLowerCase().includes(q) ||
                  (wc.reporterEmail ?? "").toLowerCase().includes(q)
                );
              });

              return (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#dcece3] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-[#133124]">
                        Women Safety Cases ({filteredCases.length})
                      </h2>
                      <p className="text-xs text-[#2d6a4f]">
                        View all pending, under review, in-progress, and resolved cases.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={womenSearch}
                        onChange={(e) => setWomenSearch(e.target.value)}
                        placeholder="Search case code, category, location, reporter..."
                        className="w-full rounded-xl border border-[#c6e5d3] px-3 py-2 text-xs sm:w-64"
                      />
                      <button
                        type="button"
                        onClick={() => setWomenSearch((s) => s.trim())}
                        className="rounded-xl border border-[#1b4332] px-3.5 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                      >
                        Search
                      </button>
                      <select
                        value={womenStatusFilter}
                        onChange={(e) => setWomenStatusFilter(e.target.value)}
                        className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option value="ALL">All Statuses ({allCases.length})</option>
                        <option value="SUBMITTED">Pending ({pendingCount})</option>
                        <option value="UNDER_REVIEW">Under Review ({reviewCount})</option>
                        <option value="IN_PROGRESS">In Progress ({progressCount})</option>
                        <option value="RESOLVED">Resolved ({resolvedCount})</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      { id: "ALL", label: `All (${allCases.length})` },
                      { id: "SUBMITTED", label: `Pending (${pendingCount})` },
                      { id: "UNDER_REVIEW", label: `Under Review (${reviewCount})` },
                      { id: "IN_PROGRESS", label: `In Progress (${progressCount})` },
                      { id: "RESOLVED", label: `Resolved (${resolvedCount})` },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setWomenStatusFilter(pill.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          womenStatusFilter === pill.id
                            ? "bg-[#1b4332] text-white"
                            : "border border-[#dcece3] bg-[#f7fcf8] text-[#1b4332] hover:bg-[#e9f5ec]"
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredCases.length === 0 ? (
                  <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
                    No women safety cases match your filter.
                  </p>
                ) : (
                  filteredCases.map((wc) => (
                    <div
                      key={wc.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-[#133124]">
                              {wc.caseCode}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-bold ${
                                wc.status === "RESOLVED"
                                  ? "bg-[#e9f5ec] text-[#1b4332]"
                                  : wc.status === "IN_PROGRESS" || wc.status === "UNDER_REVIEW"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {wc.status === "SUBMITTED" ? "PENDING" : wc.status}
                            </span>
                            <span className="rounded-full border border-[#dcece3] px-2.5 py-0.5 font-bold text-[#133124]">
                              Urgency: {wc.urgency}
                            </span>
                          </div>
                          <p className="mt-2 text-sm font-bold text-[#133124]">
                            {wc.category} — {wc.location}
                          </p>
                          <p className="mt-1 text-xs text-[#1b4332]">
                            Reporter:{" "}
                            {wc.isAnonymous
                              ? "Anonymous"
                              : `${wc.reporterName || "N/A"} (${wc.reporterPhone || "No phone"}${
                                  wc.reporterEmail ? `, ${wc.reporterEmail}` : ""
                                })`}
                          </p>
                          <p className="mt-2 text-sm text-[#133124]">{wc.description}</p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          {wc.status !== "RESOLVED" && wc.status !== "CLOSED" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSafetyCase(
                                    wc.id,
                                    "UNDER_REVIEW",
                                    "Case received and under review by our support desk."
                                  )
                                }
                                className="rounded-full border border-[#dcece3] px-3.5 py-1.5 font-bold text-[#1b4332]"
                              >
                                Under Review
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSafetyCase(
                                    wc.id,
                                    "IN_PROGRESS",
                                    "Support coordinator assigned and assistance in progress."
                                  )
                                }
                                className="rounded-full bg-[#40916c] px-3.5 py-1.5 font-bold text-white"
                              >
                                In Progress
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSafetyCase(
                                    wc.id,
                                    "RESOLVED",
                                    "Case resolved and follow-up completed."
                                  )
                                }
                                className="rounded-full bg-[#1b4332] px-3.5 py-1.5 font-bold text-white"
                              >
                                Mark Resolved
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setWomenChatCase(wc);
                                  setWomenChatNote(wc.adminNotes || "");
                                }}
                                className="rounded-full border border-[#1b4332] bg-[#e9f5ec] px-3.5 py-1.5 font-bold text-[#133124] hover:bg-[#dcece3]"
                              >
                                Chat with Women
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setWomenCallCase(wc);
                                  setWomenCallNote(wc.adminNotes || "");
                                }}
                                className="rounded-full border border-[#40916c] bg-white px-3.5 py-1.5 font-bold text-[#1b4332] hover:bg-[#f7fcf8]"
                              >
                                Call Assistant
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteRecord("WOMEN_CASE", wc.id, wc.caseCode)}
                            className="rounded-full border border-red-200 px-3.5 py-1.5 font-bold text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {womenChatCase && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg space-y-4 rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl">
                      <div className="flex items-start justify-between gap-2 border-b border-[#eef6f0] pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#133124]">
                            Chat with Women — {womenChatCase.caseCode}
                          </h3>
                          <p className="text-[11px] text-[#2d6a4f]">
                            Reporter:{" "}
                            {womenChatCase.isAnonymous
                              ? "Anonymous"
                              : `${womenChatCase.reporterName || "N/A"} (${
                                  womenChatCase.reporterPhone || "No phone"
                                })`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWomenChatCase(null)}
                          className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                          aria-label="Close chat"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="rounded-2xl bg-[#f7fcf8] p-3.5">
                        <p className="font-bold text-[#133124]">Case Summary</p>
                        <p className="mt-1 text-[#1b4332]">{womenChatCase.description}</p>
                      </div>

                      <div>
                        <label className="font-bold text-[#1b4332]">
                          Support Message / Case Response
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Type a supportive response or guidance note..."
                          value={womenChatNote}
                          onChange={(e) => setWomenChatNote(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        {!womenChatCase.isAnonymous && womenChatCase.reporterPhone ? (
                          <a
                            href={`https://wa.me/${womenChatCase.reporterPhone.replace(
                              /\D/g,
                              ""
                            )}?text=${encodeURIComponent(
                              `Hello ${
                                womenChatCase.reporterName || ""
                              }, this is AYKON Foundation Trust (R) Women Safety Support Desk regarding case ${
                                womenChatCase.caseCode
                              }. ${womenChatNote || "How can we assist you right now?"}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-[#1b4332] px-4 py-2 font-bold text-white hover:bg-[#133124]"
                          >
                            Open WhatsApp Chat
                          </a>
                        ) : (
                          <span className="text-[11px] text-[#2d6a4f]">
                            No direct phone available for WhatsApp; save note to case record.
                          </span>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setWomenChatCase(null)}
                            className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateSafetyCase(
                                womenChatCase.id,
                                "IN_PROGRESS",
                                womenChatNote || "Support chat initiated with reporter."
                              );
                              setWomenChatCase(null);
                            }}
                            className="rounded-full bg-[#40916c] px-4 py-2 font-bold text-white"
                          >
                            Save Message &amp; Set In Progress
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {womenCallCase && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg space-y-4 rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl">
                      <div className="flex items-start justify-between gap-2 border-b border-[#eef6f0] pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#133124]">
                            Call Assistant — {womenCallCase.caseCode}
                          </h3>
                          <p className="text-[11px] text-[#2d6a4f]">
                            Urgency: <strong>{womenCallCase.urgency}</strong> •{" "}
                            {womenCallCase.location}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWomenCallCase(null)}
                          className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                          aria-label="Close call assistant"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="grid gap-2 rounded-2xl bg-[#f7fcf8] p-4 sm:grid-cols-2">
                        {!womenCallCase.isAnonymous && womenCallCase.reporterPhone ? (
                          <a
                            href={`tel:${womenCallCase.reporterPhone}`}
                            className="rounded-xl bg-[#1b4332] px-4 py-2.5 text-center font-bold text-white hover:bg-[#133124]"
                          >
                            Call Reporter ({womenCallCase.reporterPhone})
                          </a>
                        ) : (
                          <div className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-center font-semibold text-[#2d6a4f]">
                            Anonymous / No Phone
                          </div>
                        )}
                        <a
                          href="tel:181"
                          className="rounded-xl border border-[#1b4332] bg-white px-4 py-2.5 text-center font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                        >
                          Women Helpline: 181
                        </a>
                        <a
                          href="tel:112"
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center font-bold text-red-700"
                        >
                          Emergency Police: 112
                        </a>
                        <a
                          href="tel:1091"
                          className="rounded-xl border border-[#dcece3] bg-white px-4 py-2.5 text-center font-bold text-[#133124]"
                        >
                          Women Police Desk: 1091
                        </a>
                      </div>

                      <div>
                        <label className="font-bold text-[#1b4332]">Call Log &amp; Action Taken</label>
                        <textarea
                          rows={3}
                          placeholder="Record call summary, assistance provided, or referral details..."
                          value={womenCallNote}
                          onChange={(e) => setWomenCallNote(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setWomenCallCase(null)}
                          className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateSafetyCase(
                              womenCallCase.id,
                              "IN_PROGRESS",
                              womenCallNote || "Call assistance completed by support coordinator."
                            );
                            setWomenCallCase(null);
                          }}
                          className="rounded-full bg-[#1b4332] px-4 py-2 font-bold text-white"
                        >
                          Save Call Log
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              );
            })()}

            {tab === "donors" && (() => {
              const allDonors = data.donorMembers ?? [];
              const activeDonor = selectedDonorId
                ? allDonors.find((d) => d.id === selectedDonorId) ?? null
                : null;

              if (activeDonor) {
                return (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedDonorId(null)}
                        className="rounded-full border border-[#1b4332] px-4 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                      >
                        ← Back to All Donor Members
                      </button>
                      <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                        {activeDonor.member?.memberCode ?? "DONOR USER"}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#dcece3] bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-[#133124]">
                            {activeDonor.fullName}
                          </h2>
                          <p className="mt-1 text-xs text-[#2d6a4f]">
                            {activeDonor.email}
                            {activeDonor.phone ? ` • ${activeDonor.phone}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            Total Donated: ₹{activeDonor.totalDonatedInr.toLocaleString("en-IN")}
                          </span>
                          <span className="rounded-full bg-[#f7fcf8] px-3 py-1 font-bold text-[#133124]">
                            Donations: {activeDonor.donationsCount}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 border-t border-[#eef6f0] pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Member Code</p>
                          <p className="mt-0.5 font-mono font-bold text-[#133124]">
                            {activeDonor.member?.memberCode ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">City / State / Pincode</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {[activeDonor.member?.city, activeDonor.member?.state]
                              .filter(Boolean)
                              .join(", ") || "—"}
                            {activeDonor.member?.pincode ? ` - ${activeDonor.member.pincode}` : ""}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Address</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {activeDonor.member?.address || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2d6a4f]">Joined / Status</p>
                          <p className="mt-0.5 font-bold text-[#133124]">
                            {new Date(
                              activeDonor.member?.joinedAt ?? activeDonor.createdAt
                            ).toLocaleDateString("en-IN")}{" "}
                            • {activeDonor.isActive ? "Active" : "Inactive"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#dcece3] bg-white p-6">
                      <h3 className="text-sm font-extrabold text-[#133124]">
                        All Donations by {activeDonor.fullName} ({activeDonor.donations.length})
                      </h3>

                      {activeDonor.donations.length === 0 ? (
                        <p className="mt-3 text-xs text-[#2d6a4f]">
                          No donations recorded for this donor yet.
                        </p>
                      ) : (
                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[780px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#dcece3] text-[#1b4332]">
                                <th className="py-2.5 pr-3 font-bold">Receipt No.</th>
                                <th className="py-2.5 pr-3 font-bold">Date</th>
                                <th className="py-2.5 pr-3 font-bold">Amount (₹)</th>
                                <th className="py-2.5 pr-3 font-bold">Payment Type</th>
                                <th className="py-2.5 pr-3 font-bold">Cause / Purpose</th>
                                <th className="py-2.5 pr-3 font-bold">Transaction ID</th>
                                <th className="py-2.5 font-bold">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eef6f0]">
                              {activeDonor.donations.map((d) => (
                                <tr key={d.id} className="hover:bg-[#f7fcf8]">
                                  <td className="py-3 pr-3 font-mono font-bold text-[#133124]">
                                    {d.receipt?.receiptNumber ?? d.referenceCode}
                                  </td>
                                  <td className="py-3 pr-3 text-[#2d6a4f]">
                                    {new Date(d.createdAt).toLocaleDateString("en-IN")}
                                  </td>
                                  <td className="py-3 pr-3 font-bold text-[#133124]">
                                    ₹{Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1b4332]">
                                      {d.paymentType}
                                    </span>
                                  </td>
                                  <td className="py-3 pr-3">
                                    {d.project?.title ? `${d.purpose} (${d.project.title})` : d.purpose}
                                  </td>
                                  <td className="py-3 pr-3 font-mono text-[11px] text-[#2d6a4f]">
                                    {d.transactionId || "—"}
                                  </td>
                                  <td className="py-3">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                          d.status === "VERIFIED"
                                            ? "bg-[#e9f5ec] text-[#1b4332]"
                                            : d.status === "PENDING"
                                            ? "bg-amber-100 text-amber-800"
                                            : "bg-red-100 text-red-700"
                                        }`}
                                      >
                                        {d.status}
                                      </span>
                                      {d.status === "PENDING" && (
                                        <button
                                          type="button"
                                          onClick={() => verifyDonationAndIssueTicket(d.id)}
                                          className="rounded-full bg-[#1b4332] px-2.5 py-1 text-[10px] font-bold text-white"
                                        >
                                          Verify
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const q = donorSearch.trim().toLowerCase();
              const filteredDonors = allDonors.filter((d) => {
                if (!q) return true;
                return (
                  d.fullName.toLowerCase().includes(q) ||
                  d.email.toLowerCase().includes(q) ||
                  (d.phone ?? "").toLowerCase().includes(q) ||
                  (d.member?.memberCode ?? "").toLowerCase().includes(q) ||
                  (d.member?.city ?? "").toLowerCase().includes(q)
                );
              });

              return (
                <div className="rounded-2xl border border-[#dcece3] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-[#133124]">
                        Donor Members ({allDonors.length})
                      </h2>
                      <p className="text-xs text-[#2d6a4f]">
                        Click View in front of any donor to open their profile and complete donation history.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={donorSearch}
                        onChange={(e) => setDonorSearch(e.target.value)}
                        placeholder="Search donor name, email, phone, code, city..."
                        className="w-full rounded-xl border border-[#c6e5d3] px-3 py-2 text-xs sm:w-72"
                      />
                      <button
                        type="button"
                        onClick={() => setDonorSearch((s) => s.trim())}
                        className="rounded-xl border border-[#1b4332] px-3.5 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                      >
                        Search
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddDonation(true);
                          setTab("donations");
                        }}
                        className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]"
                      >
                        + Add Donation
                      </button>
                    </div>
                  </div>

                  {filteredDonors.length === 0 ? (
                    <p className="mt-4 text-xs text-[#2d6a4f]">
                      No donor members found.
                    </p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#dcece3] text-[#1b4332]">
                            <th className="py-2.5 pr-3 font-bold">Action</th>
                            <th className="py-2.5 pr-3 font-bold">Donor Name</th>
                            <th className="py-2.5 pr-3 font-bold">Member Code</th>
                            <th className="py-2.5 pr-3 font-bold">Contact</th>
                            <th className="py-2.5 pr-3 font-bold">City</th>
                            <th className="py-2.5 pr-3 font-bold">Donations</th>
                            <th className="py-2.5 font-bold">Total Donated</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#eef6f0]">
                          {filteredDonors.map((donor) => (
                            <tr key={donor.id} className="hover:bg-[#f7fcf8]">
                              <td className="py-3 pr-3">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedDonorId(donor.id)}
                                    className="rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#133124]"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteRecord("DONOR", donor.id, donor.fullName)
                                    }
                                    className="rounded-full border border-red-200 px-3 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                              <td className="py-3 pr-3">
                                <p className="font-bold text-[#133124]">{donor.fullName}</p>
                                <p className="text-[11px] text-[#2d6a4f]">
                                  {donor.isActive ? "Active" : "Inactive"}
                                </p>
                              </td>
                              <td className="py-3 pr-3 font-mono font-bold text-[#133124]">
                                {donor.member?.memberCode ?? "—"}
                              </td>
                              <td className="py-3 pr-3">
                                <p>{donor.email}</p>
                                {donor.phone && (
                                  <p className="text-[11px] text-[#2d6a4f]">{donor.phone}</p>
                                )}
                              </td>
                              <td className="py-3 pr-3 text-[#2d6a4f]">
                                {donor.member?.city || "—"}
                              </td>
                              <td className="py-3 pr-3 font-bold text-[#133124]">
                                {donor.donationsCount}
                              </td>
                              <td className="py-3 pr-3 font-bold text-[#1b4332]">
                                ₹{donor.totalDonatedInr.toLocaleString("en-IN")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}

            {tab === "donations" && (() => {
              const q = donSearch.trim().toLowerCase();
              const filtered = data.donations.filter((d) => {
                if (donPaymentFilter !== "ALL" && d.paymentType !== donPaymentFilter) return false;
                if (donStatusFilter !== "ALL" && d.status !== donStatusFilter) return false;
                if (!q) return true;
                return (
                  d.donorName.toLowerCase().includes(q) ||
                  d.donorEmail.toLowerCase().includes(q) ||
                  (d.donorPhone || "").toLowerCase().includes(q) ||
                  (d.receipt?.receiptNumber || "").toLowerCase().includes(q) ||
                  (d.transactionId || "").toLowerCase().includes(q) ||
                  (d.luckyDrawTicket?.ticketNumber || "").toLowerCase().includes(q) ||
                  d.referenceCode.toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcece3] bg-white p-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        type="text"
                        placeholder="Search donor, receipt, txn ID..."
                        value={donSearch}
                        onChange={(e) => setDonSearch(e.target.value)}
                        className="w-56 rounded-xl border border-[#dcece3] px-3 py-2 text-xs outline-none focus:border-[#1b4332]"
                      />
                      <button
                        type="button"
                        onClick={() => setDonSearch((s) => s.trim())}
                        className="rounded-xl border border-[#1b4332] px-3 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                      >
                        Search
                      </button>
                      <select
                        value={donPaymentFilter}
                        onChange={(e) => setDonPaymentFilter(e.target.value)}
                        className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option value="ALL">All Payment Types</option>
                        <option value="Cash in Hand (Pending)">Cash in Hand (Pending)</option>
                        <option value="Cash in Hand">Cash in Hand</option>
                        <option value="Online">Online</option>
                        <option value="UPI">UPI</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                      </select>
                      <select
                        value={donStatusFilter}
                        onChange={(e) => setDonStatusFilter(e.target.value)}
                        className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddDonation(true)}
                        className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]"
                      >
                        + Add Donation
                      </button>
                      <a
                        href="/api/admin/donations/export"
                        className="inline-flex items-center gap-2 rounded-full border border-[#1b4332] px-4 py-2 text-xs font-bold text-[#1b4332]"
                      >
                        <Download className="h-4 w-4" />
                        Export CSV
                      </a>
                    </div>
                  </div>

                  {showAddDonation && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                      <form
                        onSubmit={handleAddManualDonation}
                        className="max-h-[90vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[#eef6f0] pb-3">
                          <div>
                            <h3 className="text-base font-extrabold text-[#133124]">
                              Add Donation Manually
                            </h3>
                            <p className="text-[11px] text-[#2d6a4f]">
                              Record Cash in Hand or Online Payment and generate an official receipt.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowAddDonation(false)}
                            className="rounded-lg p-1.5 text-[#1b4332] hover:bg-[#e9f5ec]"
                            aria-label="Close modal"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            required
                            placeholder="Donor Name *"
                            value={dDonorName}
                            onChange={(e) => setDDonorName(e.target.value)}
                            className="rounded-xl border border-[#dcece3] px-3 py-2"
                          />
                          <input
                            type="email"
                            required
                            placeholder="Donor Email *"
                            value={dDonorEmail}
                            onChange={(e) => setDDonorEmail(e.target.value)}
                            className="rounded-xl border border-[#dcece3] px-3 py-2"
                          />
                          <input
                            type="tel"
                            placeholder="Donor Phone"
                            value={dDonorPhone}
                            onChange={(e) => setDDonorPhone(e.target.value)}
                            className="rounded-xl border border-[#dcece3] px-3 py-2"
                          />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="number"
                            required
                            min={1}
                            placeholder="Amount (INR) *"
                            value={dAmountInr}
                            onChange={(e) => setDAmountInr(Number(e.target.value))}
                            className="rounded-xl border border-[#dcece3] px-3 py-2 font-bold"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Cause / Purpose *"
                            value={dPurpose}
                            onChange={(e) => setDPurpose(e.target.value)}
                            className="rounded-xl border border-[#dcece3] px-3 py-2"
                          />
                          <select
                            value={dPaymentType}
                            onChange={(e) =>
                              setDPaymentType(
                                e.target.value as
                                  | "Cash in Hand"
                                  | "Online"
                                  | "UPI"
                                  | "Bank Transfer"
                              )
                            }
                            className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 font-semibold"
                          >
                            <option value="Cash in Hand">Cash in Hand</option>
                            <option value="Online">Online Payment</option>
                            <option value="UPI">UPI</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Transaction ID / Ref (optional)"
                            value={dTransactionId}
                            onChange={(e) => setDTransactionId(e.target.value)}
                            className="rounded-xl border border-[#dcece3] px-3 py-2"
                          />
                        </div>
                        {data.projects.length > 0 && (
                          <select
                            value={dProjectId}
                            onChange={(e) => setDProjectId(e.target.value)}
                            className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2"
                          >
                            <option value="">General / No specific project</option>
                            {data.projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                Project: {p.title}
                              </option>
                            ))}
                          </select>
                        )}
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowAddDonation(false)}
                            className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingDonation}
                            className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                          >
                            {savingDonation ? "Saving..." : "Save Donation & Generate Receipt"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold text-[#1b4332]">
                        <tr>
                          <th className="p-3">Receipt No.</th>
                          <th className="p-3">Donor &amp; Contact</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Payment Type</th>
                          <th className="p-3">Transaction ID</th>
                          <th className="p-3">Cause</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Date</th>
                          <th className="p-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((d) => (
                          <tr key={d.id} className="border-b border-[#f0f7f2]">
                            <td className="p-3 font-mono font-bold">
                              {d.receipt ? (
                                <a
                                  href={`/api/receipts/${d.receipt.id}/pdf`}
                                  className="text-[#1b4332] underline"
                                >
                                  {d.receipt.receiptNumber}
                                </a>
                              ) : (
                                d.referenceCode
                              )}
                            </td>
                            <td className="p-3">
                              <p className="font-semibold text-[#133124]">{d.donorName}</p>
                              <p className="text-[11px] text-[#1b4332]">
                                {d.donorEmail}
                                {d.donorPhone ? ` • ${d.donorPhone}` : ""}
                              </p>
                            </td>
                            <td className="p-3 font-bold">
                              ₹{Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}
                            </td>
                            <td className="p-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-bold ${
                                  d.status === "PENDING" &&
                                  d.paymentType.toLowerCase().includes("cash")
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-[#e9f5ec] text-[#1b4332]"
                                }`}
                              >
                                {d.paymentType}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px]">
                              {d.transactionId || "—"}
                            </td>
                            <td className="p-3">{d.project?.title || d.purpose}</td>
                            <td className="p-3 font-bold">{d.status}</td>
                            <td className="p-3">
                              {new Date(d.createdAt).toLocaleDateString("en-IN")}
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-1.5">
                                {d.status === "PENDING" && (
                                  <button
                                    type="button"
                                    onClick={() => verifyDonationAndIssueTicket(d.id)}
                                    className="rounded-full bg-[#1b4332] px-3 py-1 text-[11px] font-bold text-white"
                                  >
                                    Verify
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteRecord(
                                      "DONATION",
                                      d.id,
                                      d.receipt?.receiptNumber || d.referenceCode
                                    )
                                  }
                                  className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {tab === "luckyDraw" && (
              <div className="space-y-8">
                <div className="grid gap-6 lg:grid-cols-2">
                  <form
                    onSubmit={createLuckyDraw}
                    className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                  >
                    <h2 className="font-bold">Create / Enable Lucky Draw</h2>
                    <input
                      required
                      placeholder="Campaign Title *"
                      value={drawTitle}
                      onChange={(e) => setDrawTitle(e.target.value)}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min={10}
                      required
                      placeholder="Ticket Price (INR)"
                      value={drawPrice}
                      onChange={(e) => setDrawPrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description / Prize Details"
                      value={drawDesc}
                      onChange={(e) => setDrawDesc(e.target.value)}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={drawAutoTree}
                        onChange={(e) => setDrawAutoTree(e.target.checked)}
                      />
                      Auto-issue unique ticket on verified Tree Plantation donations
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={drawLegalChecked}
                        onChange={(e) => setDrawLegalChecked(e.target.checked)}
                      />
                      Confirm legal &amp; compliance review completed
                    </label>
                    <button
                      type="submit"
                      className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                    >
                      Save Lucky Draw
                    </button>
                  </form>

                  <div className="space-y-3">
                    {data.luckyDraws.map((ld) => (
                      <div
                        key={ld.id}
                        className="rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold">{ld.title}</p>
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            {ld.isEnabled ? "ACTIVE" : "DISABLED"} • ₹{ld.ticketPriceInr}
                          </span>
                        </div>
                        {ld.description && <p className="mt-1 text-[#1b4332]">{ld.description}</p>}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              patchLuckyDraw({
                                action: "TOGGLE",
                                drawId: ld.id,
                                isEnabled: !ld.isEnabled,
                              })
                            }
                            className="rounded-full border border-[#dcece3] px-3.5 py-1.5 font-bold"
                          >
                            {ld.isEnabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              patchLuckyDraw({
                                action: "PICK_RANDOM_WINNER",
                                drawId: ld.id,
                              })
                            }
                            className="rounded-full bg-[#1b4332] px-3.5 py-1.5 font-bold text-white"
                          >
                            Pick Random Winner
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-base font-bold text-[#133124]">
                    Issued Lucky Draw Tickets ({data.luckyDrawTickets.length})
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold">
                        <tr>
                          <th className="p-3">Ticket No.</th>
                          <th className="p-3">Holder Name</th>
                          <th className="p-3">Contact</th>
                          <th className="p-3">Source</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Donation Ref</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.luckyDrawTickets.map((tk) => (
                          <tr key={tk.id} className="border-b border-[#f0f7f2]">
                            <td className="p-3 font-mono font-bold">{tk.ticketNumber}</td>
                            <td className="p-3 font-semibold">{tk.holderName}</td>
                            <td className="p-3">
                              {tk.holderEmail}
                              {tk.holderPhone ? ` • ${tk.holderPhone}` : ""}
                            </td>
                            <td className="p-3">{tk.sourceType}</td>
                            <td className="p-3">
                              ₹{Math.round(tk.amountInPaise / 100).toLocaleString("en-IN")}
                            </td>
                            <td className="p-3 font-mono">
                              {tk.donation?.referenceCode || "—"}
                            </td>
                            <td className="p-3">
                              {tk.isWinner ? (
                                <span className="rounded-full bg-[#1b4332] px-2.5 py-1 font-bold text-white">
                                  WINNER
                                </span>
                              ) : (
                                "Active"
                              )}
                            </td>
                            <td className="p-3">
                              {!tk.isWinner && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    patchLuckyDraw({ action: "MARK_WINNER", ticketId: tk.id })
                                  }
                                  className="rounded-full border border-[#dcece3] px-3 py-1 font-bold"
                                >
                                  Mark Winner
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === "projects" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={createProject}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Create Approved Project</h2>
                  <input
                    required
                    placeholder="Project Title *"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Slug (optional)"
                    value={projSlug}
                    onChange={(e) => setProjSlug(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Category"
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Location *"
                      value={projLocation}
                      onChange={(e) => setProjLocation(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="number"
                    placeholder="Target Trees"
                    value={projTargetTrees}
                    onChange={(e) => setProjTargetTrees(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Description *"
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="space-y-2 rounded-xl border border-[#dcece3] bg-[#f7fcf8] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1b4332]">
                        Project Cover Photo
                      </span>
                      <label className="cursor-pointer rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#133124]">
                        {uploadingImage ? "Uploading..." : "Upload Image"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleAdminImageUpload(f, "aykon/projects", setProjCoverImageUrl);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {projCoverImageUrl && (
                      <img
                        src={projCoverImageUrl}
                        alt="Project cover preview"
                        className="h-32 w-full rounded-lg object-cover"
                      />
                    )}
                    <input
                      type="url"
                      placeholder="Or paste cover image URL (optional)"
                      value={projCoverImageUrl}
                      onChange={(e) => setProjCoverImageUrl(e.target.value)}
                      className="w-full rounded-lg border border-[#dcece3] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish Project
                  </button>
                </form>

                <div className="space-y-3">
                  {data.projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#dcece3] bg-white p-4 text-xs"
                    >
                      <div>
                        <p className="text-sm font-bold">{p.title}</p>
                        <p className="text-[#1b4332]">
                          {p.location} • {p.treesPlanted}/{p.targetTrees} trees • {p.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteRecord("PROJECT", p.id, p.title)}
                        className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "events" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
                  <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#f7fcf8] p-1">
                    <button
                      type="button"
                      onClick={() => setEvFormMode("event")}
                      className={`rounded-xl py-2 text-xs font-bold transition ${
                        evFormMode === "event" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                      }`}
                    >
                      Create Event
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvFormMode("campaign")}
                      className={`rounded-xl py-2 text-xs font-bold transition ${
                        evFormMode === "campaign" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                      }`}
                    >
                      Create Campaign
                    </button>
                  </div>

                  {evFormMode === "event" ? (
                    <form onSubmit={createEvent} className="space-y-4">
                      <div>
                        <h2 className="text-base font-extrabold text-[#133124]">
                          Publish Upcoming Event
                        </h2>
                        <p className="text-xs text-[#2d6a4f]">
                          Published events appear on /events and /volunteer for registrations.
                        </p>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#1b4332]">Event Title *</label>
                        <input
                          required
                          placeholder="e.g. Mangalore Mega Sapling Drive"
                          value={evTitle}
                          onChange={(e) => setEvTitle(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">Location *</label>
                          <input
                            required
                            placeholder="City / Venue"
                            value={evLocation}
                            onChange={(e) => setEvLocation(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">
                            Capacity (Optional)
                          </label>
                          <input
                            type="number"
                            min={1}
                            placeholder="e.g. 100"
                            value={evCapacity}
                            onChange={(e) => setEvCapacity(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#1b4332]">
                          Start Date &amp; Time *
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={evDate}
                          onChange={(e) => setEvDate(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#1b4332]">Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Describe the event schedule, goals, and volunteer instructions..."
                          value={evDesc}
                          onChange={(e) => setEvDesc(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                        />
                      </div>

                      <div className="space-y-2 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1b4332]">
                            Event Photo (Optional)
                          </span>
                          <label className="cursor-pointer rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#133124]">
                            {uploadingImage ? "Uploading..." : "Upload Photo"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={uploadingImage}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleAdminImageUpload(f, "aykon/events", setEvImageUrl);
                                e.target.value = "";
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                        {evImageUrl && (
                          <img
                            src={evImageUrl}
                            alt="Event preview"
                            className="h-32 w-full rounded-xl object-cover"
                          />
                        )}
                        <input
                          type="url"
                          placeholder="Or paste event photo URL (optional)"
                          value={evImageUrl}
                          onChange={(e) => setEvImageUrl(e.target.value)}
                          className="w-full rounded-lg border border-[#dcece3] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#1b4332] py-3 text-xs font-bold text-white transition hover:bg-[#133124]"
                      >
                        Publish Event
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={createCampaign} className="space-y-4">
                      <div>
                        <h2 className="text-base font-extrabold text-[#133124]">
                          Launch Campaign
                        </h2>
                        <p className="text-xs text-[#2d6a4f]">
                          Published campaigns appear on /events and /volunteer.
                        </p>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#1b4332]">
                          Campaign Title *
                        </label>
                        <input
                          required
                          placeholder="e.g. Green Mangalore 2026 Campaign"
                          value={campTitle}
                          onChange={(e) => setCampTitle(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">
                            Linked Project (Optional)
                          </label>
                          <select
                            value={campProjectId}
                            onChange={(e) => setCampProjectId(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2.5 text-sm"
                          >
                            <option value="">None</option>
                            {data.projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">
                            Start Date (Optional)
                          </label>
                          <input
                            type="date"
                            value={campDate}
                            onChange={(e) => setCampDate(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#1b4332]">Description *</label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Describe campaign objectives and community impact..."
                          value={campDesc}
                          onChange={(e) => setCampDesc(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                        />
                      </div>

                      <div className="space-y-2 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1b4332]">
                            Campaign Banner Photo (Optional)
                          </span>
                          <label className="cursor-pointer rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#133124]">
                            {uploadingImage ? "Uploading..." : "Upload Photo"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={uploadingImage}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleAdminImageUpload(f, "aykon/events", setCampBannerUrl);
                                e.target.value = "";
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                        {campBannerUrl && (
                          <img
                            src={campBannerUrl}
                            alt="Campaign banner preview"
                            className="h-32 w-full rounded-xl object-cover"
                          />
                        )}
                        <input
                          type="url"
                          placeholder="Or paste banner photo URL (optional)"
                          value={campBannerUrl}
                          onChange={(e) => setCampBannerUrl(e.target.value)}
                          className="w-full rounded-lg border border-[#dcece3] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#1b4332] py-3 text-xs font-bold text-white transition hover:bg-[#133124]"
                      >
                        Publish Campaign
                      </button>
                    </form>
                  )}
                </div>

                <div className="space-y-4">
                  {(() => {
                    const selectedEvent = selectedEventId
                      ? data.events.find((ev) => ev.id === selectedEventId) ?? null
                      : null;

                    if (selectedEvent) {
                      return (
                        <div className="rounded-2xl border border-[#dcece3] bg-white p-5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef6f0] pb-3">
                            <div>
                              <button
                                type="button"
                                onClick={() => setSelectedEventId(null)}
                                className="mb-2 rounded-full border border-[#1b4332] px-3 py-1 text-[11px] font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                              >
                                ← Back to All Events
                              </button>
                              <h3 className="text-base font-extrabold text-[#133124]">
                                {selectedEvent.title} — Participants ({selectedEvent.registrations.length})
                              </h3>
                              <p className="text-[#2d6a4f]">
                                {new Date(selectedEvent.startDate).toLocaleString("en-IN")}
                                {selectedEvent.location ? ` • ${selectedEvent.location}` : ""}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteRecord("EVENT", selectedEvent.id, selectedEvent.title)}
                              className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                            >
                              Delete Event
                            </button>
                          </div>

                          {selectedEvent.registrations.length === 0 ? (
                            <p className="mt-4 text-xs text-[#2d6a4f]">
                              No participants have joined this event yet.
                            </p>
                          ) : (
                            <div className="mt-4 overflow-x-auto">
                              <table className="w-full min-w-[560px] text-left text-xs">
                                <thead>
                                  <tr className="border-b border-[#dcece3] text-[#1b4332]">
                                    <th className="py-2 pr-3 font-bold">Participant</th>
                                    <th className="py-2 pr-3 font-bold">Contact</th>
                                    <th className="py-2 pr-3 font-bold">Role</th>
                                    <th className="py-2 pr-3 font-bold">Attendance</th>
                                    <th className="py-2 font-bold">Action</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#eef6f0]">
                                  {selectedEvent.registrations.map((r) => (
                                    <tr key={r.id}>
                                      <td className="py-2.5 pr-3 font-bold text-[#133124]">
                                        {r.name}
                                      </td>
                                      <td className="py-2.5 pr-3">
                                        <p>{r.email}</p>
                                        {r.phone && (
                                          <p className="text-[11px] text-[#2d6a4f]">{r.phone}</p>
                                        )}
                                      </td>
                                      <td className="py-2.5 pr-3">{r.roleType}</td>
                                      <td className="py-2.5 pr-3">
                                        <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1b4332]">
                                          {r.attendance}
                                        </span>
                                      </td>
                                      <td className="py-2.5">
                                        <div className="flex gap-1">
                                          <button
                                            type="button"
                                            onClick={() => markAttendance(r.id, "PRESENT")}
                                            className="rounded-full bg-[#1b4332] px-2.5 py-1 text-[11px] font-bold text-white"
                                          >
                                            Present
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => markAttendance(r.id, "ABSENT")}
                                            className="rounded-full border border-[#dcece3] px-2.5 py-1 text-[11px] font-bold"
                                          >
                                            Absent
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return data.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-2xl border border-[#dcece3] bg-white p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#133124]">{ev.title}</p>
                            <p className="text-[#1b4332]">
                              {new Date(ev.startDate).toLocaleString("en-IN")} •{" "}
                              {ev.registrations.length} participants
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedEventId(ev.id)}
                              className="rounded-full bg-[#1b4332] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#133124]"
                            >
                              View Participants ({ev.registrations.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const dt = new Date(ev.startDate);
                                const localIso = Number.isNaN(dt.getTime())
                                  ? ""
                                  : new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
                                      .toISOString()
                                      .slice(0, 16);
                                setEditingEvent({
                                  id: ev.id,
                                  title: ev.title,
                                  location: ev.location || "",
                                  startDate: localIso,
                                  capacity: ev.capacity ? String(ev.capacity) : "",
                                  imageUrl: ev.imageUrl || "",
                                  description: ev.description || "",
                                  status:
                                    (ev.status as
                                      | "UPCOMING"
                                      | "ONGOING"
                                      | "COMPLETED"
                                      | "CANCELLED") || "UPCOMING",
                                });
                              }}
                              className="rounded-full border border-[#1b4332] px-3 py-1 text-[11px] font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteRecord("EVENT", ev.id, ev.title)}
                              className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ));
                  })()}

                  {(data.campaigns ?? []).length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h3 className="text-sm font-extrabold text-[#133124]">
                        Published Campaigns ({data.campaigns?.length ?? 0})
                      </h3>
                      {(data.campaigns ?? []).map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#dcece3] bg-white p-4 text-xs"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#133124]">{c.title}</p>
                            <p className="text-[#1b4332]">
                              Status: {c.status}
                              {c.startDate
                                ? ` • Starts ${new Date(c.startDate).toLocaleDateString("en-IN")}`
                                : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteRecord("CAMPAIGN", c.id, c.title)}
                            className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {editingEvent && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form
                      onSubmit={handleSaveEventEdit}
                      className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-[#eef6f0] pb-3">
                        <h3 className="text-base font-extrabold text-[#133124]">Edit Event</h3>
                        <button
                          type="button"
                          onClick={() => setEditingEvent(null)}
                          className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                          aria-label="Close"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Event Title *"
                        value={editingEvent.title}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, title: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Location *"
                          value={editingEvent.location}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, location: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                        <input
                          type="datetime-local"
                          required
                          value={editingEvent.startDate}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, startDate: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <select
                          value={editingEvent.status}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              status: e.target.value as
                                | "UPCOMING"
                                | "ONGOING"
                                | "COMPLETED"
                                | "CANCELLED",
                            })
                          }
                          className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-sm"
                        >
                          <option value="UPCOMING">UPCOMING</option>
                          <option value="ONGOING">ONGOING</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          placeholder="Capacity (optional)"
                          value={editingEvent.capacity}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, capacity: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="space-y-2 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#1b4332]">Event Banner Photo</span>
                          <label className="cursor-pointer rounded-full bg-[#1b4332] px-3 py-1 text-[11px] font-bold text-white">
                            {uploadingImage ? "Uploading..." : "Upload Photo"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={uploadingImage}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleAdminImageUpload(f, "aykon/events", (url) =>
                                    setEditingEvent((prev) =>
                                      prev ? { ...prev, imageUrl: url } : prev
                                    )
                                  );
                                }
                                e.target.value = "";
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                        <input
                          type="url"
                          placeholder="Event Image URL (optional)"
                          value={editingEvent.imageUrl}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, imageUrl: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <textarea
                        rows={3}
                        required
                        placeholder="Event Description *"
                        value={editingEvent.description}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, description: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingEvent(null)}
                          className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEventEdit}
                          className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                        >
                          {savingEventEdit ? "Saving..." : "Save Event"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {tab === "media" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={addGalleryItem}
                  className="space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
                >
                  <div>
                    <h2 className="text-base font-extrabold text-[#133124]">
                      Add Gallery Photo / Video
                    </h2>
                    <p className="text-xs text-[#2d6a4f]">
                      Upload field photos or add video links to the public AYKON Gallery.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Media Title *</label>
                    <input
                      required
                      placeholder="e.g. Community Tree Plantation Drive"
                      value={galTitle}
                      onChange={(e) => setGalTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Category *</label>
                      <input
                        required
                        placeholder="Plantation / Community / Event"
                        value={galCategory}
                        onChange={(e) => setGalCategory(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Media Type</label>
                      <select
                        value={galType}
                        onChange={(e) => setGalType(e.target.value as "PHOTO" | "VIDEO")}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm"
                      >
                        <option value="PHOTO">Photo</option>
                        <option value="VIDEO">Video</option>
                      </select>
                    </div>
                  </div>

                  {galType === "PHOTO" && (
                    <div className="space-y-2 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#133124]">Upload Photo</p>
                          <p className="text-[11px] text-[#2d6a4f]">
                            JPG, PNG, or WebP (max 10 MB)
                          </p>
                        </div>
                        <label className="cursor-pointer rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]">
                          {uploadingImage ? "Uploading..." : "Choose Photo"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={uploadingImage}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleAdminImageUpload(f, "aykon/media", setGalUrl);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {galUrl && (
                        <img
                          src={galUrl}
                          alt="Media preview"
                          className="h-40 w-full rounded-xl object-cover"
                        />
                      )}
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">
                      {galType === "PHOTO" ? "Photo URL (Optional)" : "Video URL *"}
                    </label>
                    <input
                      type="url"
                      required={galType === "VIDEO"}
                      placeholder={
                        galType === "PHOTO"
                          ? "Auto-filled after upload or paste image URL"
                          : "Paste YouTube / video URL"
                      }
                      value={galUrl}
                      onChange={(e) => setGalUrl(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">
                      Description / Caption (Shown on Hover)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Short description of this photo or event moment..."
                      value={galCaption}
                      onChange={(e) => setGalCaption(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#1b4332] py-3 text-xs font-bold text-white transition hover:bg-[#133124]"
                  >
                    Publish Media
                  </button>
                </form>
                <div className="space-y-2">
                  {data.gallery.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dcece3] bg-white p-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p>
                          <strong>{g.title}</strong> ({g.mediaType} • {g.category})
                        </p>
                        {g.caption && (
                          <p className="mt-0.5 truncate text-[11px] text-[#2d6a4f]">{g.caption}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingMedia({
                              id: g.id,
                              title: g.title,
                              category: g.category,
                              mediaUrl: g.mediaUrl || "",
                              caption: g.caption || "",
                            })
                          }
                          className="rounded-full border border-[#1b4332] px-3 py-1 text-[11px] font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRecord("PHOTO", g.id, g.title)}
                          className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {editingMedia && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form
                      onSubmit={handleSaveMediaEdit}
                      className="w-full max-w-lg space-y-3 rounded-3xl border border-[#c6e5d3] bg-white p-6 text-xs shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-[#eef6f0] pb-3">
                        <h3 className="text-base font-extrabold text-[#133124]">
                          Edit Media &amp; Image Description
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingMedia(null)}
                          className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                          aria-label="Close"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Media Title *"
                        value={editingMedia.title}
                        onChange={(e) =>
                          setEditingMedia({ ...editingMedia, title: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Category *"
                        value={editingMedia.category}
                        onChange={(e) =>
                          setEditingMedia({ ...editingMedia, category: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <input
                        type="url"
                        placeholder="Media URL"
                        value={editingMedia.mediaUrl}
                        onChange={(e) =>
                          setEditingMedia({ ...editingMedia, mediaUrl: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={3}
                        placeholder="Image Description / Caption..."
                        value={editingMedia.caption}
                        onChange={(e) =>
                          setEditingMedia({ ...editingMedia, caption: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                      />
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingMedia(null)}
                          className="rounded-full border border-[#dcece3] px-4 py-2 font-bold text-[#1b4332]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingMediaEdit}
                          className="rounded-full bg-[#1b4332] px-5 py-2 font-bold text-white disabled:opacity-60"
                        >
                          {savingMediaEdit ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {tab === "academy" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={createCourse}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Create AYKON Academy Course</h2>
                  <input
                    required
                    placeholder="Course Title *"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Instructor *"
                      value={courseInstructor}
                      onChange={(e) => setCourseInstructor(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Category *"
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Course Description *"
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish Course
                  </button>
                </form>
                <div className="space-y-2">
                  {data.courses.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#dcece3] bg-white p-4 text-xs"
                    >
                      <div>
                        <p className="text-sm font-bold">{c.title}</p>
                        <p className="text-[#1b4332]">
                          {c.instructor} • {c._count.materials} lessons • {c._count.enrollments}{" "}
                          enrolled
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteRecord("COURSE", c.id, c.title)}
                        className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "announcements" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={publishAnnouncement}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Publish Announcement &amp; Notification</h2>
                  <input
                    required
                    placeholder="Announcement Title *"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <select
                    value={annAudience}
                    onChange={(e) =>
                      setAnnAudience(e.target.value as "ALL" | "MEMBERS" | "VOLUNTEERS")
                    }
                    className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">All Users &amp; Public</option>
                    <option value="MEMBERS">Members Only</option>
                    <option value="VOLUNTEERS">Volunteers Only</option>
                  </select>
                  <textarea
                    required
                    rows={4}
                    placeholder="Message *"
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish &amp; Notify
                  </button>
                </form>
                <div className="space-y-2">
                  {data.announcements.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#dcece3] bg-white p-4 text-xs"
                    >
                      <div>
                        <p className="font-bold">{a.title}</p>
                        <p className="text-[#1b4332]">Audience: {a.audience}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteRecord("ANNOUNCEMENT", a.id, a.title)}
                        className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "messages" && (() => {
              const allMessages = data.contactMessages ?? [];
              const pendingCount = allMessages.filter((m) => !m.isResolved).length;
              const resolvedCount = allMessages.filter((m) => m.isResolved).length;
              const q = contactSearch.trim().toLowerCase();
              const filteredMessages = allMessages.filter((m) => {
                if (contactFilter === "PENDING" && m.isResolved) return false;
                if (contactFilter === "RESOLVED" && !m.isResolved) return false;
                if (!q) return true;
                return (
                  m.name.toLowerCase().includes(q) ||
                  m.email.toLowerCase().includes(q) ||
                  (m.phone ?? "").toLowerCase().includes(q) ||
                  m.subject.toLowerCase().includes(q) ||
                  m.message.toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#dcece3] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-extrabold text-[#133124]">
                          Contact Messages ({filteredMessages.length})
                        </h2>
                        <p className="text-xs text-[#2d6a4f]">
                          Messages submitted from the public Contact Us page (/contact).
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={contactSearch}
                          onChange={(e) => setContactSearch(e.target.value)}
                          placeholder="Search name, email, phone, subject..."
                          className="w-full rounded-xl border border-[#c6e5d3] px-3 py-2 text-xs sm:w-64"
                        />
                        <button
                          type="button"
                          onClick={() => setContactSearch((s) => s.trim())}
                          className="rounded-xl border border-[#1b4332] px-3.5 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                        >
                          Search
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(
                        [
                          { id: "ALL", label: `All (${allMessages.length})` },
                          { id: "PENDING", label: `Pending (${pendingCount})` },
                          { id: "RESOLVED", label: `Resolved (${resolvedCount})` },
                        ] as const
                      ).map((pill) => (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setContactFilter(pill.id)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                            contactFilter === pill.id
                              ? "bg-[#1b4332] text-white"
                              : "border border-[#dcece3] bg-[#f7fcf8] text-[#1b4332] hover:bg-[#e9f5ec]"
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredMessages.length === 0 ? (
                    <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
                      No contact messages found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredMessages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-2xl border border-[#dcece3] bg-white p-5 text-xs shadow-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-extrabold text-[#133124]">{m.subject}</p>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    m.isResolved
                                      ? "bg-[#e9f5ec] text-[#1b4332]"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {m.isResolved ? "RESOLVED" : "PENDING"}
                                </span>
                              </div>
                              <p className="mt-1 text-[#1b4332]">
                                <strong>{m.name}</strong> • {m.email}
                                {m.phone ? ` • ${m.phone}` : ""} •{" "}
                                {new Date(m.createdAt).toLocaleString("en-IN")}
                              </p>
                              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#f7fcf8] p-3 text-sm text-[#133124]">
                                {m.message}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={`mailto:${m.email}?subject=${encodeURIComponent(
                                  `Re: ${m.subject}`
                                )}`}
                                className="rounded-full border border-[#1b4332] px-3.5 py-1.5 font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
                              >
                                Reply
                              </a>
                              <button
                                type="button"
                                onClick={() => toggleContactResolved(m.id, !m.isResolved)}
                                className={`rounded-full px-3.5 py-1.5 font-bold ${
                                  m.isResolved
                                    ? "border border-amber-300 text-amber-800 hover:bg-amber-50"
                                    : "bg-[#1b4332] text-white"
                                }`}
                              >
                                {m.isResolved ? "Reopen" : "Mark Resolved"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  deleteRecord("CONTACT_MESSAGE", m.id, `${m.name} — ${m.subject}`)
                                }
                                className="rounded-full border border-red-200 px-3.5 py-1.5 font-bold text-red-700 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {tab === "audit" && (
              <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold">
                    <tr>
                      <th className="p-3">Time</th>
                      <th className="p-3">Actor</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Entity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.auditLogs.map((log) => (
                      <tr key={log.id} className="border-b border-[#f0f7f2]">
                        <td className="p-3">{new Date(log.createdAt).toLocaleString("en-IN")}</td>
                        <td className="p-3">{log.actor?.email || "System"}</td>
                        <td className="p-3 font-bold">{log.action}</td>
                        <td className="p-3">{log.entityType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        </main>
      </div>
    </div>
  );
}
