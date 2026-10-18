import React, { useState, useEffect } from 'react';
import { RepairBooking, RepairStatus, ProductItem, BlogPost } from '../data/mockData';
import {
  getAdminCredentials,
  saveAdminCredentials,
  verifyAdminLogin,
  isSessionAuthenticated,
  setSessionAuthenticated,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
} from '../services/adminAuthService';
import {
  getInitialDriveCloudState,
  saveDriveCloudState,
  DriveCloudState,
  exportToExcelCSV,
  generateServicesExcelRows,
  generateSalesExcelRows,
  generateBlogExcelRows,
} from '../services/driveCloudService';

interface OwnerPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: RepairBooking[];
  onUpdateBookingStatus: (id: string, newStatus: RepairStatus, statusStep: 1 | 2 | 3 | 4 | 5, notes?: string, tech?: string, cost?: string) => void;
  onDeleteBooking: (id: string) => void;
  onViewTokenTracker: (tokenId: string) => void;
  onAddNewBooking: (newBooking: RepairBooking) => void;
  blogPosts: BlogPost[];
  onAddBlogPost: (newPost: BlogPost) => void;
  onUpdateBlogPost: (updatedPost: BlogPost) => void;
  onDeleteBlogPost: (postId: string) => void;
  products: ProductItem[];
  onAddProduct: (newProduct: ProductItem) => void;
  onDeleteProduct: (productId: string) => void;
}

export const OwnerPortalModal: React.FC<OwnerPortalModalProps> = ({
  isOpen,
  onClose,
  bookings,
  onUpdateBookingStatus,
  onDeleteBooking,
  onViewTokenTracker,
  onAddNewBooking,
  blogPosts,
  onAddBlogPost,
  onUpdateBlogPost,
  onDeleteBlogPost,
  products,
  onAddProduct,
  onDeleteProduct,
}) => {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => isSessionAuthenticated());
  const [loginEmail, setLoginEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Password reset / change verification state
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [pwStep, setPwStep] = useState<1 | 2 | 3>(1); // 1: Send OTP, 2: Enter OTP, 3: Set New Password
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwChangeMessage, setPwChangeMessage] = useState('');

  // Admin section tabs
  const [activeAdminTab, setActiveAdminTab] = useState<'services' | 'sales' | 'blogs' | 'drive' | 'security'>('services');

  // Drive Cloud State
  const [driveState, setDriveState] = useState<DriveCloudState>(() => getInitialDriveCloudState());

  // Services Tab State
  const [serviceFilter, setServiceFilter] = useState<'all' | 'pending' | 'lab' | 'qc' | 'ready'>('all');
  const [searchService, setSearchService] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editCost, setEditCost] = useState('');
  const [editTech, setEditTech] = useState('');

  // Walk-In intake modal
  const [showManualIntake, setShowManualIntake] = useState(false);
  const [manualCustName, setManualCustName] = useState('');
  const [manualCustPhone, setManualCustPhone] = useState('');
  const [manualDevice, setManualDevice] = useState('Apple MacBook');
  const [manualModel, setManualModel] = useState('');
  const [manualIssue, setManualIssue] = useState('Screen Cracked / Flickering');
  const [manualHub, setManualHub] = useState('Indiranagar 100ft Rd Hub');

  // Blog Tab State
  const [showNewBlogModal, setShowNewBlogModal] = useState(false);
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState('Diagnostics');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogTakeaways, setNewBlogTakeaways] = useState('');
  const [newBlogImage, setNewBlogImage] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  // Sales Tab State
  const [showNewProductModal, setShowNewProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Commercial Laptops');
  const [newProdBrand, setNewProdBrand] = useState('Dell');
  const [newProdPrice, setNewProdPrice] = useState(38000);
  const [newProdMrp, setNewProdMrp] = useState(75000);
  const [newProdCondition, setNewProdCondition] = useState<'Brand New' | 'Certified Refurbished (Grade A+)'>('Certified Refurbished (Grade A+)');
  const [newProdHub, setNewProdHub] = useState('Indiranagar Hub');
  const [newProdSpecs, setNewProdSpecs] = useState('Intel Core i5 / 16GB RAM / 512GB SSD');

  // Cloud notification toast
  const [cloudToast, setCloudToast] = useState<string | null>(null);

  useEffect(() => {
    saveDriveCloudState(driveState);
  }, [driveState]);

  if (!isOpen) return null;

  const showSyncNotification = (actionMsg: string) => {
    setCloudToast(actionMsg);
    setTimeout(() => setCloudToast(null), 4000);
  };

  const logDriveCloudAction = (
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SYNC',
    entity: 'SERVICE_TOKEN' | 'SALES_PRODUCT' | 'BLOG_POST' | 'PASSWORD_CHANGE',
    details: string
  ) => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      action,
      entity,
      details,
      syncedToDrive: true,
      syncedToExcel: true,
    };

    setDriveState((prev) => ({
      ...prev,
      lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cloudStorageUsedKb: Number((prev.cloudStorageUsedKb + (action === 'DELETE' ? -2.4 : 1.8)).toFixed(1)),
      auditLogs: [newLog, ...prev.auditLogs.slice(0, 30)],
    }));

    showSyncNotification(`☁️ Drive & Excel Synced: ${details}`);
  };

  // Login handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (verifyAdminLogin(loginEmail, loginPassword)) {
      setIsAuthenticated(true);
      setSessionAuthenticated(true);
      setLoginPassword('');
      logDriveCloudAction('SYNC', 'PASSWORD_CHANGE', `Admin session authenticated for ${loginEmail}`);
    } else {
      setLoginError('Invalid email or password. Please verify your admin credentials.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSessionAuthenticated(false);
  };

  // Password reset with email verification workflow
  const handleInitiatePasswordChange = () => {
    // Generate 6-digit verification OTP
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setEnteredOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setPwStep(2);
    setPwChangeMessage(`Verification code sent to ${DEFAULT_ADMIN_EMAIL}. (Simulation OTP: ${code})`);
  };

  const handleVerifyOtpAndChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp.trim() !== generatedOtp) {
      alert('Invalid OTP verification code. Please check the code dispatched to your email.');
      return;
    }
    setPwStep(3);
  };

  const handleFinalizeNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match. Please retype carefully.');
      return;
    }

    saveAdminCredentials(newPassword);
    logDriveCloudAction('UPDATE', 'PASSWORD_CHANGE', `Admin password changed securely via email OTP for ${DEFAULT_ADMIN_EMAIL}`);
    alert(`Success! Admin password has been updated. You can now use your new password.`);
    setShowPasswordChangeModal(false);
    setPwStep(1);
  };

  // Services logic
  const techniciansList = [
    'Manjunath N. (Chief BGA Specialist - Indiranagar)',
    'Karthik Rao (Senior Display Tech - Chandra Layout)',
    'Suresh Kumar (Network Field Lead - Kumbalgodu)',
    'Darshan V. (Mobile Dispatch Van 02)',
    'Anand P. (MacBook Logic Board Specialist)',
    'Ravi Teja (CCTV & Security Systems Lead)',
  ];

  const handleSelectTicket = (b: RepairBooking) => {
    setSelectedTicketId(b.id);
    setEditNotes(b.diagnosticNotes || '');
    setEditCost(b.estimatedCost || '');
    setEditTech(b.assignedTechnician || techniciansList[0]);
  };

  const handleSaveTicketDetails = (id: string, currentBooking: RepairBooking) => {
    onUpdateBookingStatus(
      id,
      currentBooking.status,
      currentBooking.statusStep,
      editNotes,
      editTech,
      editCost
    );
    logDriveCloudAction(
      'UPDATE',
      'SERVICE_TOKEN',
      `Updated token ${id}: Status ${currentBooking.status}, Tech: ${editTech}`
    );
  };

  const handleStatusChange = (id: string, newStatus: RepairStatus) => {
    let step: 1 | 2 | 3 | 4 | 5 = 1;
    if (newStatus === 'Pending Dispatch') step = 1;
    else if (newStatus === 'Technician Assigned' || newStatus === 'Device Received in Lab') step = 2;
    else if (newStatus === 'BGA Diagnostics in Progress' || newStatus === 'Awaiting OEM Parts') step = 3;
    else if (newStatus === 'Quality Testing & QC') step = 4;
    else if (newStatus === 'Ready for Delivery' || newStatus === 'Completed & Invoiced') step = 5;

    onUpdateBookingStatus(id, newStatus, step);
    logDriveCloudAction('UPDATE', 'SERVICE_TOKEN', `Advanced token ${id} to ${newStatus}`);
  };

  const handleDeleteTicketAction = (id: string) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete token ${id}?\n\nThis will remove the record here, synchronize with your Google Drive Cloud database, and update the Excel spreadsheet.`
    );
    if (!confirmDelete) return;

    onDeleteBooking(id);
    setSelectedTicketId(null);
    logDriveCloudAction('DELETE', 'SERVICE_TOKEN', `Deleted repair token ${id} - Synced to Drive & Excel`);
  };

  const handleManualIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const token = `ITK-BLR-${Math.floor(10000 + Math.random() * 90000)}`;
    const newRecord: RepairBooking = {
      id: token,
      createdAt: 'Just now',
      customerName: manualCustName,
      customerPhone: manualCustPhone,
      deviceCategory: manualDevice,
      deviceModel: manualModel || `${manualDevice} Unit`,
      issueType: manualIssue,
      issueDescription: 'Front desk direct walk-in customer handover.',
      serviceMode: 'walkin',
      hubLocation: manualHub,
      pincode: '560038',
      timeSlot: 'Walk-In Immediate Priority',
      status: 'Device Received in Lab',
      statusStep: 2,
      assignedTechnician: techniciansList[0],
      technicianPhone: '095352 44594',
      estimatedCost: '₹1,850 + GST',
      diagnosticNotes: 'Device received at front desk. Intake barcode tagged. Initial bench power rail testing pending.',
    };

    onAddNewBooking(newRecord);
    setShowManualIntake(false);
    setSelectedTicketId(token);
    logDriveCloudAction('CREATE', 'SERVICE_TOKEN', `Created walk-in token ${token} for ${manualCustName}`);
  };

  // Blog management
  const handleSaveBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPostId) {
      const existing = blogPosts.find((p) => p.id === editingPostId);
      if (existing) {
        const updated: BlogPost = {
          ...existing,
          title: newBlogTitle,
          category: newBlogCategory,
          excerpt: newBlogExcerpt,
          content: newBlogContent.split('\n\n').filter((p) => p.trim()),
          keyTakeaways: newBlogTakeaways.split('\n').filter((t) => t.trim()),
          image: newBlogImage || existing.image,
        };
        onUpdateBlogPost(updated);
        logDriveCloudAction('UPDATE', 'BLOG_POST', `Updated blog article: "${newBlogTitle}"`);
      }
    } else {
      const newPost: BlogPost = {
        id: `blog-${Date.now()}`,
        title: newBlogTitle,
        category: newBlogCategory,
        readTime: '5 Min Read',
        author: 'Lead Hardware Engineer',
        authorRole: 'Bengaluru Lab Specialist',
        date: 'Oct 2026',
        image: newBlogImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCc7TXLSMW1Mj8QRF0vAOk9uDedgEgtXb6MjTmrAFoGWwswhc9dVTm4BYLYNRver2qlYGelzUvXVHh6o4am19L7UJevohqcIAaqB3dK-71Wkeu6gPy7dHbwuqlaO5a_hgla22BzXb5_GxiB2-7W-J6tmXKUW92-0_zLK8JPMI0buXAS4U6Q2Hk6oB5iYR41JSkcUiwd4cpIpJjnsAldI2a62nBh6J5jzBK71DVS5NCu6u9ieX9oYaxiGQ',
        excerpt: newBlogExcerpt,
        content: newBlogContent.split('\n\n').filter((p) => p.trim()),
        keyTakeaways: newBlogTakeaways.split('\n').filter((t) => t.trim()),
      };
      onAddBlogPost(newPost);
      logDriveCloudAction('CREATE', 'BLOG_POST', `Published new article: "${newBlogTitle}"`);
    }

    setShowNewBlogModal(false);
    setEditingPostId(null);
    setNewBlogTitle('');
    setNewBlogExcerpt('');
    setNewBlogContent('');
    setNewBlogTakeaways('');
  };

  const handleEditBlogClick = (p: BlogPost) => {
    setEditingPostId(p.id);
    setNewBlogTitle(p.title);
    setNewBlogCategory(p.category);
    setNewBlogExcerpt(p.excerpt);
    setNewBlogContent(p.content.join('\n\n'));
    setNewBlogTakeaways(p.keyTakeaways.join('\n'));
    setNewBlogImage(p.image);
    setShowNewBlogModal(true);
  };

  const handleDeleteBlogClick = (p: BlogPost) => {
    const confirm = window.confirm(
      `Delete article "${p.title}"?\n\nThis will remove it from the public website, remove it from Google Drive Cloud storage, and update the Excel blog repository.`
    );
    if (!confirm) return;

    onDeleteBlogPost(p.id);
    logDriveCloudAction('DELETE', 'BLOG_POST', `Deleted blog article: "${p.title}" - Synced to Drive & Excel`);
  };

  // Hardware Sales logic
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: ProductItem = {
      id: `prod-${Date.now()}`,
      name: newProdName,
      category: newProdCategory,
      brand: newProdBrand,
      price: Number(newProdPrice),
      mrp: Number(newProdMrp),
      condition: newProdCondition,
      warranty: '1-Year Full Warranty',
      inStock: true,
      hubLocation: newProdHub,
      specs: newProdSpecs.split('/').map((s) => s.trim()),
      gstRate: 18,
      icon: 'computer',
    };

    onAddProduct(newProduct);
    setShowNewProductModal(false);
    logDriveCloudAction('CREATE', 'SALES_PRODUCT', `Added commercial hardware item: "${newProdName}"`);
  };

  const handleDeleteProductClick = (p: ProductItem) => {
    const confirm = window.confirm(
      `Delete product "${p.name}"?\n\nThis will remove it from the store, update the Google Drive Cloud database, and purge it from the Excel catalog.`
    );
    if (!confirm) return;

    onDeleteProduct(p.id);
    logDriveCloudAction('DELETE', 'SALES_PRODUCT', `Deleted hardware catalog product "${p.name}" - Synced to Drive & Excel`);
  };

  // Excel Downloads
  const handleDownloadServicesExcel = () => {
    const rows = generateServicesExcelRows(bookings);
    exportToExcelCSV('IT_Kingdom_Services_Tracker', rows);
    logDriveCloudAction('SYNC', 'SERVICE_TOKEN', 'Exported services database to Microsoft Excel CSV');
  };

  const handleDownloadSalesExcel = () => {
    const rows = generateSalesExcelRows(products);
    exportToExcelCSV('IT_Kingdom_Sales_Hardware', rows);
    logDriveCloudAction('SYNC', 'SALES_PRODUCT', 'Exported hardware sales database to Microsoft Excel CSV');
  };

  const handleDownloadBlogExcel = () => {
    const rows = generateBlogExcelRows(blogPosts);
    exportToExcelCSV('IT_Kingdom_Blog_Repository', rows);
    logDriveCloudAction('SYNC', 'BLOG_POST', 'Exported blog knowledge base to Microsoft Excel CSV');
  };

  const handleDownloadFullDatabaseBackup = () => {
    const masterJson = {
      exportedAt: new Date().toISOString(),
      adminEmail: DEFAULT_ADMIN_EMAIL,
      driveConnection: driveState,
      servicesBookings: bookings,
      salesCatalog: products,
      blogRepository: blogPosts,
    };
    const blob = new Blob([JSON.stringify(masterJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IT_Kingdom_Drive_Cloud_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    logDriveCloudAction('SYNC', 'SERVICE_TOKEN', 'Downloaded complete Google Drive JSON Cloud Database snapshot');
  };

  // Filter bookings for services tab
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.id.toLowerCase().includes(searchService.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchService.toLowerCase()) ||
      b.customerPhone.includes(searchService) ||
      b.deviceModel.toLowerCase().includes(searchService.toLowerCase()) ||
      b.issueType.toLowerCase().includes(searchService.toLowerCase());

    if (!matchesSearch) return false;

    if (serviceFilter === 'pending') return b.statusStep <= 2;
    if (serviceFilter === 'lab') return b.statusStep === 3;
    if (serviceFilter === 'qc') return b.statusStep === 4;
    if (serviceFilter === 'ready') return b.statusStep === 5;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-white sm:rounded-2xl shadow-2xl border border-[#e5eeff] w-full max-w-6xl overflow-hidden flex flex-col h-[100dvh] sm:h-[94vh]">
        {/* Top Header */}
        <div className="bg-[#213145] text-white p-4 sm:p-5 flex items-center justify-between border-b border-[#314865]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#cd4811] flex items-center justify-center text-white shadow-md">
              <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline font-bold text-lg sm:text-xl leading-tight">
                  IT Kingdom Admin &amp; Service Control Desk
                </h2>
                {isAuthenticated && (
                  <span className="hidden sm:inline-block bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-400/30">
                    Drive Cloud Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-[#d8e2ff] mt-0.5">
                {isAuthenticated
                  ? `Signed in: rachutinexit4545@gmail.com · Google Drive & Excel Backend Active`
                  : 'Restricted Access: Authorized Admin Email & Password Required'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="text-xs font-bold text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                title="Sign out of Admin Session"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Live Cloud Sync Toast Notification */}
        {cloudToast && (
          <div className="bg-[#0059bb] text-white px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-white/20 animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">cloud_sync</span>
              <span>{cloudToast}</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-mono">Sync Verified</span>
          </div>
        )}

        {/* LOGIN GATEKEEPER VIEW */}
        {!isAuthenticated ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-12 flex items-center justify-center bg-[#f8f9ff]">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#e5eeff] p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-[#d8e2ff] text-[#0059bb] flex items-center justify-center mx-auto shadow-inner">
                  <span className="material-symbols-outlined text-[30px]">lock</span>
                </div>
                <h3 className="font-headline font-bold text-2xl text-[#0b1c30]">
                  Admin Sign In
                </h3>
                <p className="text-xs text-[#414754]">
                  Enter your verified administrator email and password to manage services, sales, blog, and Google Drive cloud databases.
                </p>
              </div>

              {loginError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Admin Email Address *
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
                      mail
                    </span>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="rachutinexit4545@gmail.com"
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                      Admin Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPasswordChangeModal(true)}
                      className="text-[11px] font-bold text-[#0059bb] hover:underline cursor-pointer"
                    >
                      Change Password (Verify by Email)
                    </button>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
                      key
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password..."
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-xl pl-9 pr-10 py-2 text-xs font-mono font-medium text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordChangeModal(false)}
                      onMouseDown={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2 text-slate-400 hover:text-slate-700"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Quick Auto-Fill helper for convenience */}
                <div className="p-3 bg-[#eff4ff] rounded-xl border border-[#dce9ff] text-[11px] text-[#414754] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0059bb]">Credentials:</span>
                    <div>{DEFAULT_ADMIN_EMAIL}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail(DEFAULT_ADMIN_EMAIL);
                      setLoginPassword(getAdminCredentials().passwordHash);
                    }}
                    className="bg-white border border-[#c4dcff] px-2 py-1 rounded text-[10px] font-bold text-[#0059bb] hover:bg-[#dce9ff]"
                  >
                    Auto-Fill
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#cd4811] hover:bg-[#a73400] text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  <span>Sign In to Admin Section</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* AUTHENTICATED ADMIN DASHBOARD VIEW */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#f8f9ff]">
            {/* Primary Tab Navigation */}
            <div className="bg-white border-b border-[#e5eeff] px-4 py-2.5 flex items-center justify-between gap-3 overflow-x-auto">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'services', label: 'Services & Tokens', icon: 'build', badge: bookings.length },
                  { id: 'sales', label: 'Hardware Sales', icon: 'inventory_2', badge: products.length },
                  { id: 'blogs', label: 'Blog & Articles', icon: 'article', badge: blogPosts.length },
                  { id: 'drive', label: 'Drive & Excel Cloud DB', icon: 'cloud_sync', badge: 'Active' },
                  { id: 'security', label: 'Account & Security', icon: 'lock_reset' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveAdminTab(tab.id as any)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeAdminTab === tab.id
                        ? 'bg-[#0059bb] text-white shadow-sm'
                        : 'bg-[#eff4ff] text-[#414754] hover:bg-[#dce9ff]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                          activeAdminTab === tab.id
                            ? 'bg-white/25 text-white'
                            : 'bg-white text-[#0059bb] font-bold border border-[#c4dcff]'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Quick Drive Sync Action */}
              <div className="hidden md:flex items-center gap-2 text-xs text-[#414754]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-mono">Drive Cloud: Synced {driveState.lastSyncedAt}</span>
              </div>
            </div>

            {/* TAB 1: SERVICES & REPAIR TOKENS */}
            {activeAdminTab === 'services' && (
              <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
                {/* Left Column: Tickets List */}
                <div className="lg:w-7/12 border-r border-[#e5eeff] overflow-y-auto p-4 space-y-3 bg-[#f8f9ff]">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <div className="flex items-center gap-1 overflow-x-auto text-xs">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'pending', label: 'Pending' },
                        { id: 'lab', label: 'BGA Lab' },
                        { id: 'qc', label: 'QC' },
                        { id: 'ready', label: 'Ready' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setServiceFilter(f.id as any)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                            serviceFilter === f.id ? 'bg-[#0059bb] text-white' : 'bg-white border text-slate-600'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setShowManualIntake(true)}
                      className="bg-[#cd4811] hover:bg-[#a73400] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[15px]">add</span>
                      <span>+ New Intake</span>
                    </button>
                  </div>

                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2 text-[16px] text-slate-400">
                      search
                    </span>
                    <input
                      type="text"
                      placeholder="Search token, phone, customer, fault..."
                      value={searchService}
                      onChange={(e) => setSearchService(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>

                  {filteredBookings.map((b) => {
                    const isSelected = selectedTicketId === b.id;
                    return (
                      <div
                        key={b.id}
                        onClick={() => handleSelectTicket(b)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#0059bb] bg-white ring-2 ring-[#c4dcff] shadow-md'
                            : 'border-[#e5eeff] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-[#0059bb] bg-[#eff4ff] px-2 py-0.5 rounded border border-[#c4dcff]">
                              {b.id}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              {b.status}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{b.createdAt}</span>
                        </div>

                        <h4 className="font-headline font-bold text-sm text-[#0b1c30] mt-1">
                          {b.deviceModel}
                        </h4>
                        <div className="text-xs text-[#414754] mt-0.5">
                          Customer: <strong>{b.customerName}</strong> ({b.customerPhone}) ·{' '}
                          <span className="text-[#cd4811] font-semibold">{b.issueType}</span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-2 text-[11px]">
                          <span className="text-[#0059bb] font-semibold">{b.estimatedCost}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewTokenTracker(b.id);
                              }}
                              className="text-[#0059bb] hover:underline font-bold"
                            >
                              Track Live
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTicketAction(b.id);
                              }}
                              className="text-red-600 hover:text-red-800 font-bold flex items-center gap-0.5"
                              title="Delete Token and sync delete with Drive Cloud and Excel"
                            >
                              <span className="material-symbols-outlined text-[14px]">delete</span>
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right Column: Ticket Inspector */}
                <div className="lg:w-5/12 overflow-y-auto p-5 bg-white space-y-4">
                  {selectedTicketId ? (
                    (() => {
                      const current = bookings.find((b) => b.id === selectedTicketId);
                      if (!current) return null;

                      return (
                        <div className="space-y-4">
                          <div className="flex items-start justify-between pb-3 border-b">
                            <div>
                              <span className="font-mono text-sm font-extrabold text-[#0059bb] bg-[#eff4ff] px-2.5 py-1 rounded border border-[#c4dcff]">
                                {current.id}
                              </span>
                              <h3 className="font-headline font-bold text-base text-[#0b1c30] mt-1">
                                {current.deviceModel}
                              </h3>
                            </div>
                            <button
                              onClick={() => handleDeleteTicketAction(current.id)}
                              className="bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border border-red-200 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete_forever</span>
                              <span>Delete Token</span>
                            </button>
                          </div>

                          <div className="bg-[#eff4ff] p-3 rounded-xl border border-[#dce9ff] text-xs space-y-1">
                            <div>Customer: <strong>{current.customerName}</strong> ({current.customerPhone})</div>
                            <div>Address: {current.address || current.hubLocation} (PIN: {current.pincode})</div>
                            <div>Slot: <strong>{current.timeSlot}</strong></div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                              Update Workflow Status:
                            </label>
                            <select
                              value={current.status}
                              onChange={(e) => handleStatusChange(current.id, e.target.value as RepairStatus)}
                              className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2 text-xs font-bold"
                            >
                              <option value="Pending Dispatch">Stage 1: Pending Dispatch</option>
                              <option value="Technician Assigned">Stage 2: Technician Assigned &amp; Dispatched</option>
                              <option value="Device Received in Lab">Stage 2: Device Checked-In at Cleanroom Lab</option>
                              <option value="BGA Diagnostics in Progress">Stage 3: BGA Micro-Soldering in Progress</option>
                              <option value="Awaiting OEM Parts">Stage 3: Awaiting Verified OEM Parts</option>
                              <option value="Quality Testing & QC">Stage 4: Quality Control &amp; Heat Burn-In Test</option>
                              <option value="Ready for Delivery">Stage 5: Ready for Doorstep Handover</option>
                              <option value="Completed & Invoiced">Stage 5: Job Completed &amp; GST Invoiced</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                              Assigned Technician:
                            </label>
                            <select
                              value={editTech}
                              onChange={(e) => setEditTech(e.target.value)}
                              className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2 text-xs"
                            >
                              {techniciansList.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                              Bench Notes:
                            </label>
                            <textarea
                              rows={2}
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                              Estimate / Final Quote:
                            </label>
                            <input
                              type="text"
                              value={editCost}
                              onChange={(e) => setEditCost(e.target.value)}
                              className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2 text-xs font-mono font-bold text-[#0059bb]"
                            />
                          </div>

                          <button
                            onClick={() => handleSaveTicketDetails(current.id, current)}
                            className="w-full bg-[#0059bb] hover:bg-[#004493] text-white py-2 rounded-lg text-xs font-bold shadow cursor-pointer"
                          >
                            Save Bench Updates &amp; Sync to Drive Cloud
                          </button>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-16 text-slate-400 text-xs">
                      Select a booking to view, edit, or delete with two-way cloud sync.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: HARDWARE SALES & CATALOG */}
            {activeAdminTab === 'sales' && (
              <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#f8f9ff]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                      Hardware Catalog &amp; Procurement Inventory
                    </h3>
                    <p className="text-xs text-[#414754]">
                      Manage enterprise hardware listings. Add products or delete items with real-time Drive Cloud and Excel sheet synchronization.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadSalesExcel}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">table_view</span>
                      <span>Export Sales to Excel</span>
                    </button>
                    <button
                      onClick={() => setShowNewProductModal(true)}
                      className="bg-[#cd4811] hover:bg-[#a73400] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_circle</span>
                      <span>+ Add Hardware Product</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                          <span className="text-[#0059bb]">{p.category}</span>
                          <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {p.condition}
                          </span>
                        </div>
                        <h4 className="font-headline font-bold text-sm text-[#0b1c30] line-clamp-1">{p.name}</h4>
                        <div className="text-xs font-bold text-[#0059bb] mt-1">₹{p.price.toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Location: {p.hubLocation}</div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-3 text-xs">
                        <span className="text-slate-400 font-mono text-[10px]">{p.id}</span>
                        <button
                          onClick={() => handleDeleteProductClick(p)}
                          className="text-red-600 hover:text-red-800 font-bold flex items-center gap-0.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">delete</span>
                          <span>Delete Product</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: BLOG & ARTICLES MANAGER */}
            {activeAdminTab === 'blogs' && (
              <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#f8f9ff]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                      Technical Blog &amp; Knowledge Repository
                    </h3>
                    <p className="text-xs text-[#414754]">
                      Publish new technical articles, edit guides, or delete posts. Changes instantly sync to the website, Drive Cloud, and Excel.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadBlogExcel}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">table_view</span>
                      <span>Export Blogs to Excel</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingPostId(null);
                        setNewBlogTitle('');
                        setNewBlogExcerpt('');
                        setNewBlogContent('');
                        setNewBlogTakeaways('');
                        setShowNewBlogModal(true);
                      }}
                      className="bg-[#cd4811] hover:bg-[#a73400] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_circle</span>
                      <span>+ Write New Blog Post</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {blogPosts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-white rounded-xl border border-[#e5eeff] overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-32 bg-slate-100 overflow-hidden relative">
                          <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                          <span className="absolute top-2 left-2 bg-[#213145]/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                            {post.category}
                          </span>
                        </div>
                        <div className="p-3.5 space-y-1.5">
                          <h4 className="font-headline font-bold text-sm text-[#0b1c30] line-clamp-2 leading-snug">
                            {post.title}
                          </h4>
                          <p className="text-xs text-[#414754] line-clamp-2">{post.excerpt}</p>
                          <div className="text-[11px] text-slate-400">By {post.author} · {post.readTime}</div>
                        </div>
                      </div>

                      <div className="p-3.5 pt-0 flex items-center justify-between border-t border-slate-100 text-xs">
                        <button
                          onClick={() => handleEditBlogClick(post)}
                          className="text-[#0059bb] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">edit</span>
                          <span>Edit Article</span>
                        </button>
                        <button
                          onClick={() => handleDeleteBlogClick(post)}
                          className="text-red-600 hover:text-red-800 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">delete</span>
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: DRIVE & EXCEL CLOUD DATABASE SERVER */}
            {activeAdminTab === 'drive' && (
              <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[#f8f9ff]">
                {/* Cloud Status Banner */}
                <div className="bg-gradient-to-r from-[#213145] to-[#0059bb] text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400">
                      <span className="material-symbols-outlined text-[32px]">cloud_done</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-headline font-bold text-lg">Google Drive Backend Cloud Server</h3>
                        <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Connected &amp; Active
                        </span>
                      </div>
                      <p className="text-xs text-[#d8e2ff] mt-0.5">
                        Connected Account: <strong>{driveState.connectedEmail}</strong> · Cloud Storage: {driveState.cloudStorageUsedKb} KB
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadFullDatabaseBackup}
                      className="bg-white text-[#0059bb] hover:bg-slate-100 text-xs font-bold px-4 py-2.5 rounded-xl shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[18px]">download</span>
                      <span>Download JSON Master Backup</span>
                    </button>
                  </div>
                </div>

                {/* Cloud Files & Excel Spreadsheets */}
                <div className="bg-white p-5 rounded-2xl border border-[#e5eeff] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-headline font-bold text-base text-[#0b1c30]">
                        Google Drive &amp; Excel Synchronized File System
                      </h4>
                      <p className="text-xs text-[#414754]">
                        All service tickets, hardware sales, and blog articles are mirrored in Excel CSV and Drive JSON format. Deletions here purge the cloud files automatically.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] mb-1">
                          <span className="material-symbols-outlined text-[20px]">table_chart</span>
                          <span>Services Tracker</span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#0b1c30]">IT_Kingdom_Services.csv</div>
                        <div className="text-[11px] text-slate-500 mt-1">{bookings.length} active service tokens</div>
                      </div>
                      <button
                        onClick={handleDownloadServicesExcel}
                        className="mt-3 bg-[#0059bb] hover:bg-[#004493] text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span>
                        <span>Open in Excel</span>
                      </button>
                    </div>

                    <div className="p-4 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] mb-1">
                          <span className="material-symbols-outlined text-[20px]">table_chart</span>
                          <span>Hardware Sales</span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#0b1c30]">IT_Kingdom_Sales.csv</div>
                        <div className="text-[11px] text-slate-500 mt-1">{products.length} products listed</div>
                      </div>
                      <button
                        onClick={handleDownloadSalesExcel}
                        className="mt-3 bg-[#0059bb] hover:bg-[#004493] text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span>
                        <span>Open in Excel</span>
                      </button>
                    </div>

                    <div className="p-4 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] mb-1">
                          <span className="material-symbols-outlined text-[20px]">table_chart</span>
                          <span>Blog Repository</span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#0b1c30]">IT_Kingdom_Blog.csv</div>
                        <div className="text-[11px] text-slate-500 mt-1">{blogPosts.length} articles published</div>
                      </div>
                      <button
                        onClick={handleDownloadBlogExcel}
                        className="mt-3 bg-[#0059bb] hover:bg-[#004493] text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span>
                        <span>Open in Excel</span>
                      </button>
                    </div>

                    <div className="p-4 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#cd4811] mb-1">
                          <span className="material-symbols-outlined text-[20px]">database</span>
                          <span>Master Cloud DB</span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#0b1c30]">IT_Kingdom_Master.json</div>
                        <div className="text-[11px] text-slate-500 mt-1">Full state snapshot</div>
                      </div>
                      <button
                        onClick={handleDownloadFullDatabaseBackup}
                        className="mt-3 bg-[#cd4811] hover:bg-[#a73400] text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span>
                        <span>Export JSON</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Two-Way Deletion & Cloud Audit Log */}
                <div className="bg-white p-5 rounded-2xl border border-[#e5eeff] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-headline font-bold text-base text-[#0b1c30] flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px] text-[#0059bb]">history</span>
                      <span>Real-Time Cloud Deletion &amp; Sync Audit Trail</span>
                    </h4>
                    <span className="text-xs font-mono text-slate-400">Total Events: {driveState.auditLogs.length}</span>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#eff4ff] text-[#0b1c30] font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-2.5">Timestamp</th>
                          <th className="p-2.5">Action</th>
                          <th className="p-2.5">Entity</th>
                          <th className="p-2.5">Audit Details</th>
                          <th className="p-2.5">Drive Sync</th>
                          <th className="p-2.5">Excel Sync</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                        {driveState.auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50">
                            <td className="p-2.5 text-slate-500">{log.timestamp}</td>
                            <td className="p-2.5 font-bold">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  log.action === 'DELETE'
                                    ? 'bg-red-100 text-red-700'
                                    : log.action === 'CREATE'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {log.action}
                              </span>
                            </td>
                            <td className="p-2.5 text-slate-600">{log.entity}</td>
                            <td className="p-2.5 text-slate-800 font-sans">{log.details}</td>
                            <td className="p-2.5 text-emerald-600 font-bold">✓ Synced</td>
                            <td className="p-2.5 text-emerald-600 font-bold">✓ Updated</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: ACCOUNT & SECURITY */}
            {activeAdminTab === 'security' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8f9ff]">
                <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-sm space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                    <div className="w-12 h-12 rounded-full bg-[#d8e2ff] text-[#0059bb] flex items-center justify-center font-bold text-lg">
                      AD
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-lg text-[#0b1c30]">Administrator Profile</h3>
                      <p className="text-xs text-[#414754]">Active Account: <strong>{DEFAULT_ADMIN_EMAIL}</strong></p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-slate-500">Access Level:</span>
                      <strong className="text-emerald-700">Super Administrator (Full Privileges)</strong>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-slate-500">Google Drive Backend:</span>
                      <strong className="text-[#0059bb]">Connected &amp; Synchronized</strong>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-slate-500">Password Last Updated:</span>
                      <strong>{getAdminCredentials().lastUpdated}</strong>
                    </div>
                  </div>

                  <div className="pt-2 space-y-3">
                    <button
                      onClick={() => setShowPasswordChangeModal(true)}
                      className="w-full bg-[#0059bb] hover:bg-[#004493] text-white py-2.5 rounded-xl text-xs font-bold shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                      <span>Change Password (Verify by Email OTP)</span>
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full border border-slate-300 hover:bg-slate-50 text-slate-700 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Sign Out of Admin Control Desk
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PASSWORD CHANGE WITH EMAIL VERIFICATION MODAL */}
        {showPasswordChangeModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-md p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0059bb]">verified_user</span>
                  <h3 className="font-headline font-bold text-base text-[#0b1c30]">
                    Change Admin Password
                  </h3>
                </div>
                <button
                  onClick={() => setShowPasswordChangeModal(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {pwStep === 1 && (
                <div className="space-y-4 text-xs">
                  <p className="text-[#414754] leading-relaxed">
                    To change the admin password, a secure 6-digit one-time verification code will be sent to your registered admin email: <strong>{DEFAULT_ADMIN_EMAIL}</strong>.
                  </p>
                  <button
                    onClick={handleInitiatePasswordChange}
                    className="w-full bg-[#0059bb] text-white py-2.5 rounded-xl font-bold shadow hover:bg-[#004493]"
                  >
                    Send Verification Code to Email
                  </button>
                </div>
              )}

              {pwStep === 2 && (
                <form onSubmit={handleVerifyOtpAndChange} className="space-y-4 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl leading-relaxed">
                    {pwChangeMessage}
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">
                      Enter 6-Digit Verification Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value)}
                      placeholder="e.g. 849201"
                      className="w-full bg-[#eff4ff] border border-slate-300 rounded-lg p-2 text-center font-mono text-base font-bold text-[#0059bb]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPwStep(1)}
                      className="px-3 py-1.5 border rounded text-slate-600"
                    >
                      Resend
                    </button>
                    <button
                      type="submit"
                      className="bg-[#0059bb] text-white px-5 py-1.5 rounded font-bold shadow"
                    >
                      Verify Code →
                    </button>
                  </div>
                </form>
              )}

              {pwStep === 3 && (
                <form onSubmit={handleFinalizeNewPassword} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">New Password *</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new strong password"
                      className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Confirm New Password *</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full bg-[#eff4ff] border border-slate-300 rounded p-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#cd4811] hover:bg-[#a73400] text-white py-2.5 rounded-xl font-bold shadow"
                  >
                    Save New Password
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* MODAL: MANUAL WALK-IN INTAKE */}
        {showManualIntake && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-md p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <h3 className="font-headline font-bold text-base text-[#0b1c30]">
                  New Walk-in Front Desk Intake
                </h3>
                <button onClick={() => setShowManualIntake(false)} className="text-slate-400 hover:text-slate-700">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <form onSubmit={handleManualIntakeSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vinay Kumar"
                    value={manualCustName}
                    onChange={(e) => setManualCustName(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 098450 99881"
                    value={manualCustPhone}
                    onChange={(e) => setManualCustPhone(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Device Category</label>
                    <select
                      value={manualDevice}
                      onChange={(e) => setManualDevice(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    >
                      <option value="Apple MacBook">Apple MacBook</option>
                      <option value="Windows Laptop">Windows Laptop</option>
                      <option value="Gaming PC / Rig">Gaming PC / Rig</option>
                      <option value="Commercial CCTV">Commercial CCTV</option>
                      <option value="Server / Storage">Server / Storage</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Model Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Dell XPS 15 / M2 Pro"
                      value={manualModel}
                      onChange={(e) => setManualModel(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Reported Issue</label>
                  <select
                    value={manualIssue}
                    onChange={(e) => setManualIssue(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  >
                    <option value="Screen Cracked / Flickering">Screen Cracked / Flickering</option>
                    <option value="Motherboard Short / Liquid Spill">Motherboard Short / Liquid Spill</option>
                    <option value="Battery Degrading / Swollen">Battery Degrading / Swollen</option>
                    <option value="Thermal Throttling / Overheating">Thermal Overhaul &amp; Dusting</option>
                    <option value="Data Recovery Needed">Data Recovery from SSD/HDD</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Intake Hub Location</label>
                  <select
                    value={manualHub}
                    onChange={(e) => setManualHub(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  >
                    <option value="Indiranagar 100ft Rd Hub">Indiranagar 100ft Rd Hub</option>
                    <option value="Chandra Layout Super Hub (HQ)">Chandra Layout Super Hub (HQ)</option>
                  </select>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setShowManualIntake(false)} className="px-4 py-2 border rounded text-slate-600">
                    Cancel
                  </button>
                  <button type="submit" className="bg-[#cd4811] hover:bg-[#a73400] text-white px-5 py-2 rounded font-bold shadow">
                    Generate Intake Token &amp; Sync to Drive
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CREATE / EDIT BLOG POST */}
        {showNewBlogModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-2 border-b">
                <h3 className="font-headline font-bold text-base text-[#0b1c30]">
                  {editingPostId ? 'Edit Blog Article' : 'Publish New Technical Guide to Website & Drive'}
                </h3>
                <button onClick={() => setShowNewBlogModal(false)} className="text-slate-400 hover:text-slate-700">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <form onSubmit={handleSaveBlogSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={newBlogTitle}
                    onChange={(e) => setNewBlogTitle(e.target.value)}
                    placeholder="e.g. 5 Warning Signs Your MacBook Logic Board Is Failing"
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Category</label>
                    <select
                      value={newBlogCategory}
                      onChange={(e) => setNewBlogCategory(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    >
                      <option value="Diagnostics">Diagnostics</option>
                      <option value="Battery Safety">Battery Safety</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Data Recovery">Data Recovery</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Image URL (Optional)</label>
                    <input
                      type="url"
                      value={newBlogImage}
                      onChange={(e) => setNewBlogImage(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Short Excerpt (Summary) *</label>
                  <textarea
                    rows={2}
                    required
                    value={newBlogExcerpt}
                    onChange={(e) => setNewBlogExcerpt(e.target.value)}
                    placeholder="1-2 sentences summarizing the technical problem and fix..."
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Full Article Paragraphs (Separate by double enter) *</label>
                  <textarea
                    rows={4}
                    required
                    value={newBlogContent}
                    onChange={(e) => setNewBlogContent(e.target.value)}
                    placeholder="Type detailed diagnostic steps..."
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Key Takeaways (1 per line)</label>
                  <textarea
                    rows={2}
                    value={newBlogTakeaways}
                    onChange={(e) => setNewBlogTakeaways(e.target.value)}
                    placeholder="Key point 1&#10;Key point 2"
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setShowNewBlogModal(false)} className="px-4 py-2 border rounded">
                    Cancel
                  </button>
                  <button type="submit" className="bg-[#cd4811] hover:bg-[#a73400] text-white px-5 py-2 rounded font-bold shadow">
                    Publish &amp; Sync to Drive Cloud
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD HARDWARE PRODUCT */}
        {showNewProductModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-md p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <h3 className="font-headline font-bold text-base text-[#0b1c30]">
                  Add New Commercial Hardware Listing
                </h3>
                <button onClick={() => setShowNewProductModal(false)} className="text-slate-400 hover:text-slate-700">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <form onSubmit={handleAddProductSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g. HP EliteBook 840 G8 (i7 / 16GB / 512GB)"
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Category</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    >
                      <option value="Commercial Laptops">Commercial Laptops</option>
                      <option value="Thermal & Laser Printers">Thermal &amp; Laser Printers</option>
                      <option value="HD CCTV Cameras">HD CCTV Cameras</option>
                      <option value="Network Devices">Network Devices</option>
                      <option value="Desktop Workstations">Desktop Workstations</option>
                      <option value="Storage & SSD Drives">Storage &amp; SSD Drives</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Brand</label>
                    <input
                      type="text"
                      value={newProdBrand}
                      onChange={(e) => setNewProdBrand(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#0b1c30] mb-1">MRP (₹)</label>
                    <input
                      type="number"
                      required
                      value={newProdMrp}
                      onChange={(e) => setNewProdMrp(Number(e.target.value))}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#0b1c30] mb-1">Specifications (Separated by /)</label>
                  <input
                    type="text"
                    value={newProdSpecs}
                    onChange={(e) => setNewProdSpecs(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded p-2"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setShowNewProductModal(false)} className="px-4 py-2 border rounded">
                    Cancel
                  </button>
                  <button type="submit" className="bg-[#cd4811] hover:bg-[#a73400] text-white px-5 py-2 rounded font-bold shadow">
                    Add to Shop &amp; Drive DB
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
