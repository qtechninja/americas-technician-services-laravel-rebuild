const crypto = require('crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function seedDatabase(db) {
  const categoryCount = db.prepare('SELECT COUNT(*) as cnt FROM service_categories').get();
  if (categoryCount.cnt > 0) return;

  const insertCategory = db.prepare(
    'INSERT INTO service_categories (name, slug) VALUES (?, ?)'
  );
  const insertService = db.prepare(`
    INSERT INTO services (category_id, title, slug, description, icon, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLead = db.prepare(`
    INSERT INTO contact_leads (name, email, phone, message, service_id, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, role, password_hash, password_salt)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (user_id, action, model_type, model_id, payload, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seedAll = db.transaction(() => {
    // Categories
    const cat1 = insertCategory.run('IT Support & Help Desk', 'it-support').lastInsertRowid;
    const cat2 = insertCategory.run('Network & Infrastructure', 'network-infrastructure').lastInsertRowid;
    const cat3 = insertCategory.run('Hardware Services', 'hardware-services').lastInsertRowid;
    const cat4 = insertCategory.run('Software & Cloud', 'software-cloud').lastInsertRowid;
    const cat5 = insertCategory.run('Security Services', 'security-services').lastInsertRowid;

    // Services — IT Support
    const svc1 = insertService.run(cat1, 'Desktop & Laptop Support', 'desktop-laptop-support',
      'Comprehensive on-site and remote support for Windows and macOS workstations. Our certified technicians resolve hardware failures, OS issues, driver conflicts, and performance problems — keeping your team productive.',
      'monitor', 1, 1).lastInsertRowid;
    const svc2 = insertService.run(cat1, 'Help Desk Services', 'help-desk-services',
      'Tiered help desk coverage for businesses of all sizes. Includes ticket management, remote troubleshooting, user account administration, and escalation workflows. SLA-backed response times available.',
      'headphones', 1, 2).lastInsertRowid;
    const svc3 = insertService.run(cat1, 'Server Administration', 'server-administration',
      'Proactive management of Windows Server and Linux environments — including patching, backup verification, event log monitoring, and capacity planning. Keep your servers healthy and your data safe.',
      'server', 1, 3).lastInsertRowid;

    // Services — Network
    const svc4 = insertService.run(cat2, 'Network Installation & Cabling', 'network-installation-cabling',
      'Structured cabling, switch and router installation, and wireless access point deployment. We design and build reliable, scalable networks from the ground up — certified Cat6/Cat6A installations.',
      'network', 1, 1).lastInsertRowid;
    const svc5 = insertService.run(cat2, 'Wireless Networking', 'wireless-networking',
      'Site surveys, Wi-Fi 6 deployments, and ongoing wireless optimization. Eliminate dead zones and deliver consistent connectivity across offices, warehouses, and multi-floor facilities.',
      'wifi', 1, 2).lastInsertRowid;
    const svc6 = insertService.run(cat2, 'VPN & Remote Access', 'vpn-remote-access',
      'Secure VPN configuration and remote access solutions for distributed workforces. We implement site-to-site and client VPNs with MFA enforcement and least-privilege access policies.',
      'shield', 1, 3).lastInsertRowid;

    // Services — Hardware
    const svc7 = insertService.run(cat3, 'Printer & Peripheral Services', 'printer-peripheral-services',
      'Installation, configuration, and repair of printers, scanners, and peripherals. We manage driver updates, network printing queues, and consumables programs to reduce downtime.',
      'printer', 1, 1).lastInsertRowid;
    const svc8 = insertService.run(cat3, 'Hardware Procurement', 'hardware-procurement',
      'Vendor-neutral hardware sourcing with volume pricing. We spec, procure, image, and deploy workstations, servers, and networking equipment — from single-device replacements to fleet rollouts.',
      'package', 1, 2).lastInsertRowid;

    // Services — Software & Cloud
    const svc9 = insertService.run(cat4, 'Microsoft 365 Management', 'microsoft-365-management',
      'Full lifecycle Microsoft 365 administration — tenant setup, user provisioning, Exchange Online, SharePoint, Teams governance, and license optimization. Maximize your M365 investment.',
      'mail', 1, 1).lastInsertRowid;
    const svc10 = insertService.run(cat4, 'Cloud Backup & Disaster Recovery', 'cloud-backup-disaster-recovery',
      'Automated backup solutions with tested recovery procedures. We implement and monitor cloud-based backup for workstations, servers, and SaaS data — with documented RTO/RPO targets.',
      'cloud', 1, 2).lastInsertRowid;

    // Services — Security
    const svc11 = insertService.run(cat5, 'Endpoint Security', 'endpoint-security',
      'Deployment and management of EDR/antivirus platforms, patch management, and security baseline enforcement. Protect every device in your fleet from ransomware and modern threats.',
      'shield-check', 1, 1).lastInsertRowid;
    const svc12 = insertService.run(cat5, 'Security Awareness Training', 'security-awareness-training',
      'Phishing simulations and interactive training modules that build a security-conscious culture. Measurable improvement in click rates and incident reporting across your organization.',
      'graduation-cap', 1, 2).lastInsertRowid;

    // Users
    const adminPwd = hashPassword('Admin@123');
    const editorPwd = hashPassword('Editor@123');

    const admin = insertUser.run('Sarah Mitchell', 'admin@americastechsvc.com', 'admin',
      adminPwd.hash, adminPwd.salt).lastInsertRowid;
    const editor = insertUser.run('James Rivera', 'editor@americastechsvc.com', 'editor',
      editorPwd.hash, editorPwd.salt).lastInsertRowid;

    // Contact leads
    const leads = [
      ['Michael Chen', 'mchen@brightway.com', '(512) 555-0182', 'We need managed IT support for our 35-person office. Currently have no in-house IT staff. Looking for help desk coverage and network management.', svc2, '192.168.1.101', '2026-06-01T09:23:00'],
      ['Angela Torres', 'atorres@nexushealthcare.org', '(713) 555-0247', 'Our clinic needs HIPAA-compliant backup and endpoint security. We have about 20 workstations and a local server. Can you provide a quote?', svc10, '10.0.0.55', '2026-06-03T14:07:00'],
      ['Robert Kim', 'rkim@constructpro.net', '(469) 555-0391', 'Looking to upgrade our entire network infrastructure — replace aging switches and add wireless coverage to our warehouse. About 8,000 sq ft.', svc4, '172.16.0.22', '2026-06-07T11:45:00'],
      ['Priya Patel', 'ppatel@startupventures.io', '(214) 555-0558', 'We just signed a lease for new office space and need everything set up from scratch — cabling, Wi-Fi, workstations, and M365 tenant. 15 employees starting next month.', svc9, '10.1.1.8', '2026-06-10T16:30:00'],
      ['David Nguyen', 'dnguyen@legalgroup.com', '(832) 555-0673', 'Our law firm has been hit by phishing attempts twice this quarter. We need endpoint security and employee training ASAP. 12 staff.', svc11, '192.168.2.14', '2026-06-12T08:55:00'],
      ['Lisa Carmichael', 'lcarmichael@retailco.com', '(972) 555-0815', 'We have 3 store locations and need consistent IT support across all of them. Printers and POS peripherals keep giving us trouble.', svc7, '10.2.0.33', '2026-06-15T13:20:00'],
      ['Tom Bradshaw', 'tbradshaw@manufacturing.us', '(281) 555-0924', 'Looking to consolidate our VPN access for remote staff and standardize remote desktop policies. About 25 remote users.', svc6, '192.168.5.90', '2026-06-18T10:10:00'],
      ['Emily Watson', 'ewatson@educorp.edu', '(512) 555-1037', 'We need a full hardware procurement and imaging service for 40 new student workstations. Budget is approved. What is your lead time?', svc8, '172.20.1.5', '2026-06-20T09:00:00'],
      ['Marcus Johnson', 'mjohnson@finserv.com', '(214) 555-1148', 'Our current MSP contract is expiring. Looking for a new partner to take over server administration and help desk for our 50-person firm.', svc3, '10.5.0.17', '2026-06-22T14:45:00'],
      ['Rachel Green', 'rgreen@consultingfirm.biz', '(713) 555-1259', 'We have been meaning to set up security awareness training for our staff. Had a close call with ransomware last year. Interested in your program.', svc12, '192.168.10.44', '2026-06-24T11:30:00'],
    ];

    for (const [name, email, phone, message, service_id, ip_address, created_at] of leads) {
      insertLead.run(name, email, phone, message, service_id, ip_address, created_at);
    }

    // Audit logs
    const now = new Date().toISOString();
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    const twoDaysAgo = new Date(Date.now() - 172800000).toISOString();

    insertAudit.run(admin, 'created', 'Service', svc1, JSON.stringify({ title: 'Desktop & Laptop Support' }), twoDaysAgo);
    insertAudit.run(admin, 'created', 'Service', svc9, JSON.stringify({ title: 'Microsoft 365 Management' }), twoDaysAgo);
    insertAudit.run(editor, 'updated', 'Service', svc2, JSON.stringify({ is_active: 1 }), yesterday);
    insertAudit.run(editor, 'created', 'Service', svc12, JSON.stringify({ title: 'Security Awareness Training' }), yesterday);
    insertAudit.run(admin, 'updated', 'Service', svc11, JSON.stringify({ sort_order: 1 }), now);
    insertAudit.run(admin, 'created', 'ServiceCategory', cat5, JSON.stringify({ name: 'Security Services' }), now);
  });

  seedAll();
  console.log('[seed] Database seeded with sample data.');
}

module.exports = { seedDatabase };
