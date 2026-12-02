import os
import subprocess
import ctypes
import shutil

def get_short_path(path):
    buf = ctypes.create_unicode_buffer(500)
    ctypes.windll.kernel32.GetShortPathNameW(path, buf, 500)
    return buf.value

workspace_dir = os.path.dirname(os.path.abspath(__file__))
docs_dir = os.path.join(workspace_dir, "docs")
os.makedirs(docs_dir, exist_ok=True)

html_path = os.path.join(docs_dir, "NSN_Implementation_Plan.html")
pdf_path_docs = os.path.join(docs_dir, "NSN_Implementation_Plan.pdf")
pdf_path_root = os.path.join(workspace_dir, "NSN_Implementation_Plan.pdf")

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>NSN: Not-So-Normal To-Do-List — Master Implementation Plan & Economy Blueprint</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #2563eb;
      --primary-dark: #1d4ed8;
      --primary-light: #eff6ff;
      --accent-cyan: #06b6d4;
      --accent-purple: #7c3aed;
      --accent-amber: #f59e0b;
      --accent-rose: #f43f5e;
      --accent-emerald: #10b981;
      --dark-slate: #0f172a;
      --body-slate: #334155;
      --light-border: #e2e8f0;
      --card-bg: #f8fafc;
      --code-bg: #1e293b;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--body-slate);
      line-height: 1.55;
      font-size: 13.2px;
      background: #ffffff;
      -webkit-font-smoothing: antialiased;
    }

    @page {
      size: A4 portrait;
      margin: 16mm 14mm 16mm 14mm;
    }

    @media print {
      body {
        background: #ffffff;
      }
      .page-break {
        page-break-before: always;
        break-before: page;
      }
      .avoid-break {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .no-print {
        display: none !important;
      }
    }

    /* Cover Page */
    .cover-page {
      min-height: 98vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 40px 32px 32px;
      background: linear-gradient(145deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%);
      color: #ffffff;
      border-radius: 12px;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }

    .cover-page::before {
      content: "";
      position: absolute;
      top: -20%;
      right: -20%;
      width: 500px;
      height: 500px;
      background: radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, rgba(99, 102, 241, 0.15) 50%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    .cover-page::after {
      content: "";
      position: absolute;
      bottom: -15%;
      left: -15%;
      width: 450px;
      height: 450px;
      background: radial-gradient(circle, rgba(244, 63, 94, 0.18) 0%, rgba(124, 58, 237, 0.15) 50%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    .cover-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 2;
    }

    .cover-logo-badge {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-square {
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 20px;
      letter-spacing: -1px;
      color: #030712;
      box-shadow: 0 10px 25px -5px rgba(6, 182, 212, 0.5);
    }

    .logo-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.5px;
      color: #ffffff;
    }

    .cover-status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 6px 14px;
      border-radius: 100px;
      font-size: 11.5px;
      font-weight: 600;
      color: #38bdf8;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .cover-status-badge::before {
      content: "";
      width: 7px;
      height: 7px;
      background: #38bdf8;
      border-radius: 50%;
      box-shadow: 0 0 8px #38bdf8;
    }

    .cover-body {
      position: relative;
      z-index: 2;
      margin: 60px 0 40px;
    }

    .cover-tagline {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2.5px;
      color: #06b6d4;
      margin-bottom: 14px;
    }

    .cover-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 42px;
      font-weight: 800;
      letter-spacing: -1.5px;
      line-height: 1.12;
      margin-bottom: 16px;
      background: linear-gradient(135deg, #ffffff 30%, #cbd5e1 70%, #94a3b8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .cover-subtitle {
      font-size: 16.5px;
      color: #94a3b8;
      max-width: 650px;
      line-height: 1.6;
      margin-bottom: 32px;
      font-weight: 400;
    }

    .cover-pill-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-top: 24px;
    }

    .cover-pill-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 10px;
      padding: 12px 14px;
      backdrop-filter: blur(8px);
    }

    .pill-card-title {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #38bdf8;
      margin-bottom: 4px;
    }

    .pill-card-desc {
      font-size: 12px;
      color: #e2e8f0;
      font-weight: 500;
    }

    .cover-footer {
      position: relative;
      z-index: 2;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      padding-top: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .meta-group {
      display: flex;
      gap: 32px;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .meta-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: #64748b;
      font-weight: 700;
    }

    .meta-val {
      font-size: 12.5px;
      font-weight: 600;
      color: #e2e8f0;
    }

    /* Content Layout */
    .document-page {
      padding: 16px 0;
    }

    .doc-header-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--light-border);
      padding-bottom: 10px;
      margin-bottom: 24px;
    }

    .strip-left {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 13px;
      font-weight: 700;
      color: var(--dark-slate);
      letter-spacing: -0.3px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .strip-badge {
      background: #eff6ff;
      color: var(--primary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 700;
    }

    .strip-right {
      font-size: 11px;
      color: #64748b;
      font-weight: 600;
    }

    h1, h2, h3, h4 {
      font-family: 'Space Grotesk', sans-serif;
      color: var(--dark-slate);
      letter-spacing: -0.5px;
    }

    h1 {
      font-size: 25px;
      font-weight: 800;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      line-height: 1.2;
    }

    h2 {
      font-size: 17.5px;
      font-weight: 700;
      margin: 20px 0 10px 0;
      padding-bottom: 6px;
      border-bottom: 1.5px solid var(--light-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .h2-tag {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      background: #f1f5f9;
      color: #475569;
      padding: 2px 8px;
      border-radius: 4px;
    }

    h3 {
      font-size: 14px;
      font-weight: 700;
      margin: 14px 0 6px 0;
      color: #1e293b;
    }

    p {
      margin-bottom: 10px;
      color: #475569;
    }

    /* Cards & Grids */
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 12px 0;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 10px;
      margin: 12px 0;
    }

    .grid-4 {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin: 12px 0;
    }

    .grid-5 {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin: 12px 0;
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--light-border);
      border-radius: 8px;
      padding: 12px 14px;
      position: relative;
    }

    .card-accent-primary { border-left: 3.5px solid var(--primary); }
    .card-accent-cyan { border-left: 3.5px solid var(--accent-cyan); }
    .card-accent-purple { border-left: 3.5px solid var(--accent-purple); }
    .card-accent-amber { border-left: 3.5px solid var(--accent-amber); }
    .card-accent-rose { border-left: 3.5px solid var(--accent-rose); }
    .card-accent-emerald { border-left: 3.5px solid var(--accent-emerald); }

    .card-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--dark-slate);
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .card-desc {
      font-size: 11.5px;
      color: #64748b;
      line-height: 1.45;
    }

    /* Callouts & Alert Boxes */
    .callout {
      border-radius: 8px;
      padding: 12px 14px;
      margin: 12px 0;
      font-size: 12.2px;
      line-height: 1.5;
    }

    .callout-info {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      color: #166534;
    }

    .callout-warning {
      background: #fffbeb;
      border: 1px solid #fde68a;
      color: #92400e;
    }

    .callout-danger {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #9f1239;
    }

    .callout-dark {
      background: #0f172a;
      color: #e2e8f0;
      border: 1px solid #1e293b;
    }

    .callout-title {
      font-weight: 800;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 11.8px;
    }

    th {
      background: #f1f5f9;
      color: #1e293b;
      font-weight: 700;
      text-align: left;
      padding: 7px 9px;
      border: 1px solid var(--light-border);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    td {
      padding: 6.5px 9px;
      border: 1px solid var(--light-border);
      color: #334155;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    /* Badges & Tags */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.3px;
    }

    .badge-blue { background: #dbeafe; color: #1e40af; }
    .badge-purple { background: #ede9fe; color: #6d28d9; }
    .badge-emerald { background: #d1fae5; color: #065f46; }
    .badge-rose { background: #ffe4e6; color: #9f1239; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .badge-cyan { background: #cffafe; color: #155e75; }
    .badge-slate { background: #e2e8f0; color: #334155; }

    /* Workflow Diagram Box */
    .flow-sequence {
      display: flex;
      align-items: center;
      gap: 5px;
      margin: 12px 0;
      background: #f8fafc;
      border: 1px solid var(--light-border);
      padding: 9px 11px;
      border-radius: 8px;
      overflow-x: auto;
    }

    .flow-step {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--dark-slate);
      text-align: center;
      min-width: 80px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }

    .flow-step.active {
      background: #eff6ff;
      border-color: #3b82f6;
      color: #1d4ed8;
    }

    .flow-arrow {
      color: #94a3b8;
      font-weight: 800;
      font-size: 13px;
    }

    /* Code Blocks */
    pre, code {
      font-family: 'JetBrains Mono', monospace;
    }

    code {
      background: #f1f5f9;
      color: #0f172a;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 11px;
    }

    .code-block {
      background: var(--code-bg);
      color: #e2e8f0;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 10.8px;
      margin: 10px 0;
      line-height: 1.5;
      overflow-x: auto;
    }

    ul, ol {
      margin: 6px 0 10px 20px;
      color: #475569;
    }

    li {
      margin-bottom: 4px;
    }

    .checklist {
      list-style: none;
      margin: 6px 0 10px 0;
    }

    .checklist li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      margin-bottom: 5px;
    }

    .check-box {
      width: 15px;
      height: 15px;
      border-radius: 3px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 800;
    }

    .check-done { background: #10b981; color: white; }
    .check-todo { border: 1.5px solid #cbd5e1; background: white; }

    .toc-container {
      background: #f8fafc;
      border: 1px solid var(--light-border);
      border-radius: 8px;
      padding: 14px;
      margin: 14px 0 20px;
    }

    .toc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 20px;
    }

    .toc-item {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px dotted #cbd5e1;
      padding-bottom: 3px;
      font-size: 11px;
    }

    .toc-title {
      font-weight: 600;
      color: var(--dark-slate);
    }

    .toc-page {
      font-family: 'JetBrains Mono', monospace;
      color: var(--primary);
      font-weight: 700;
    }
  </style>
</head>
<body>

  <!-- ==================== COVER PAGE ==================== -->
  <div class="cover-page">
    <div class="cover-header">
      <div class="cover-logo-badge">
        <div class="logo-square">N</div>
        <div>
          <div class="logo-title">NSN RPG Ecosystem</div>
          <div style="font-size: 11px; color: #64748b; font-weight: 600; letter-spacing: 0.5px;">Not-So-Normal To-Do-List</div>
        </div>
      </div>
      <div class="cover-status-badge">Master Plan & Economy Spec • V2.0</div>
    </div>

    <div class="cover-body">
      <div class="cover-tagline">Architectural Blueprint, Economy & Engineering Specification</div>
      <h1 class="cover-title">NSN: Unified Gamified Productivity Platform</h1>
      <p class="cover-subtitle">
        A streamlined fusion of enterprise-grade project repositories, verified proof pipelines, 4-pillar progression economics, Tamagotchi companion mechanics, and distraction-free focus chambers.
      </p>

      <div class="cover-pill-grid">
        <div class="cover-pill-card">
          <div class="pill-card-title">Pillar I • Core Engine</div>
          <div class="pill-card-desc">Gamified Productivity & Quest Engine</div>
        </div>
        <div class="cover-pill-card">
          <div class="pill-card-title">Pillar II • Economy</div>
          <div class="pill-card-desc">4 Pure Currencies: XP, Gold, Gems, Pet XP</div>
        </div>
        <div class="cover-pill-card">
          <div class="pill-card-title">Pillar III • Companions</div>
          <div class="pill-card-desc">10-Tier Evolutions, Feeding & Pet Revival</div>
        </div>
        <div class="cover-pill-card">
          <div class="pill-card-title">Pillar IV • Projects</div>
          <div class="pill-card-desc">Repo-Style Projects & Proof Review Gates</div>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <div class="meta-group">
        <div class="meta-item">
          <span class="meta-label">Document Version</span>
          <span class="meta-val">2.0.0 Integrated Economy Spec</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Target Architecture</span>
          <span class="meta-val">Django 4.2 + Channels + React 19</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Economy Model</span>
          <span class="meta-val">4 Pure Resources (Zero Bloat)</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Publication Date</span>
          <span class="meta-val">September 2026</span>
        </div>
      </div>
      <div style="font-size: 11px; color: #64748b; font-weight: 500;">
        Confidential & Proprietary • Engineering Master Plan
      </div>
    </div>
  </div>

  <!-- ==================== TABLE OF CONTENTS & VISION ==================== -->
  <div class="document-page">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 1</span>
      </div>
      <div class="strip-right">Executive Overview & Philosophy</div>
    </div>

    <h1>1. Executive Summary & Core Vision</h1>

    <div class="callout callout-dark">
      <div class="callout-title">Core Vision Statement</div>
      <strong>NSN is not a normal to-do list.</strong> It is built upon the premise that traditional task lists fail because they offer sterile checklists devoid of intrinsic or emotional reward. NSN transforms everyday work into a shared, living, multi-layered journey where completing tasks powers characters, companions, team ventures, and epic projects simultaneously.
    </div>

    <div class="grid-3">
      <div class="card card-accent-primary">
        <div class="card-title">Productivity System</div>
        <div class="card-desc">Rigorous task scheduling, custom timers, subtasks, priorities, and proof submission.</div>
      </div>
      <div class="card card-accent-cyan">
        <div class="card-title">RPG Progression Game</div>
        <div class="card-desc">Continuous XP curves, titles, badges, gold economy, and epic world boss encounters.</div>
      </div>
      <div class="card card-accent-rose">
        <div class="card-title">Virtual Pet Simulator</div>
        <div class="card-desc">Tamagotchi mechanics: 100-level 10-tier evolutions, hunger mechanics, and memorial.</div>
      </div>
      <div class="card card-accent-purple">
        <div class="card-title">Focus Environment</div>
        <div class="card-desc">Distraction-free fullscreen sessions with 6 hand-tuned atmospheric generative ambiences.</div>
      </div>
      <div class="card card-accent-amber">
        <div class="card-title">Achievement Platform</div>
        <div class="card-desc">Milestone badges, multi-category unlock matrix, and publicly shareable trophy displays.</div>
      </div>
      <div class="card card-accent-emerald">
        <div class="card-title">Team & Projects</div>
        <div class="card-desc">Repository-style project workflows, proof review gates, meetings, and 7-digit friend IDs.</div>
      </div>
    </div>

    <h2>System Architecture Philosophy: Streamlining & Focus</h2>
    <div class="callout callout-warning">
      <div class="callout-title">Architectural Simplification: Pure 4-Pillar Economy</div>
      To maintain laser-sharp product focus and eliminate cognitive friction, the previously prototyped generic shop and item inventory have been explicitly removed. Instead, NSN operates on exactly <strong>four non-overlapping currencies</strong>: <strong>XP</strong>, <strong>Gold</strong>, <strong>Gems</strong>, and <strong>Pet XP</strong>.
    </div>

    <h2>Table of Contents</h2>
    <div class="toc-container">
      <div class="toc-grid">
        <div class="toc-item"><span class="toc-title">1. Executive Summary & Core Vision</span><span class="toc-page">02</span></div>
        <div class="toc-item"><span class="toc-title">2. User Onboarding & Welcome Ceremony</span><span class="toc-page">03</span></div>
        <div class="toc-item"><span class="toc-title">3. Main Navigation & Command Dashboard</span><span class="toc-page">03</span></div>
        <div class="toc-item"><span class="toc-title">4. Task Engine & Multi-Sensory Completion</span><span class="toc-page">04</span></div>
        <div class="toc-item"><span class="toc-title">5. NSN Economy System (4 Pure Resources)</span><span class="toc-page">04</span></div>
        <div class="toc-item"><span class="toc-title">6. Pet Companion System & Evolution Hierarchy</span><span class="toc-page">06</span></div>
        <div class="toc-item"><span class="toc-title">7. Pet Feeding, Hunger & Permanent Death Engine</span><span class="toc-page">06</span></div>
        <div class="toc-item"><span class="toc-title">8. Goal Boss Battles & Battle UI</span><span class="toc-page">07</span></div>
        <div class="toc-item"><span class="toc-title">9. Focus Mode & 6 Atmospheric Environments</span><span class="toc-page">07</span></div>
        <div class="toc-item"><span class="toc-title">10. Visual Analytics & Heatmap Reporting</span><span class="toc-page">08</span></div>
        <div class="toc-item"><span class="toc-title">11. Profile Architecture & Pet Memorial</span><span class="toc-page">08</span></div>
        <div class="toc-item"><span class="toc-title">12. Friends, 7-Digit NSN ID & Social Fabric</span><span class="toc-page">09</span></div>
        <div class="toc-item"><span class="toc-title">13. Team Collaboration & Role System</span><span class="toc-page">09</span></div>
        <div class="toc-item"><span class="toc-title">14. Project System & Repository Workflow</span><span class="toc-page">10</span></div>
        <div class="toc-item"><span class="toc-title">15. Proof Submission & Verification Pipeline</span><span class="toc-page">10</span></div>
        <div class="toc-item"><span class="toc-title">16. Team Communication, Chat & Meeting System</span><span class="toc-page">11</span></div>
        <div class="toc-item"><span class="toc-title">17. Technical Architecture & Resume Showcase</span><span class="toc-page">11</span></div>
        <div class="toc-item"><span class="toc-title">18. Step-by-Step Engineering Roadmap</span><span class="toc-page">12</span></div>
      </div>
    </div>
  </div>

  <!-- ==================== ONBOARDING & NAVIGATION ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 2 & 3</span>
      </div>
      <div class="strip-right">Onboarding Flow & Navigation Hierarchy</div>
    </div>

    <h1>2. User Onboarding: The 4-Step Awakening</h1>
    <p>
      Onboarding in NSN is not a standard account form; it is an initiation ritual designed to immerse the user into their role as a productivity hero within 90 seconds.
    </p>

    <div class="grid-4 avoid-break">
      <div class="card card-accent-cyan">
        <div class="badge badge-cyan" style="margin-bottom: 6px;">STEP 1</div>
        <div class="card-title">Choose Avatar</div>
        <div class="card-desc">
          Select baseline hero class:
          <ul style="margin: 6px 0 0 14px; font-size: 11px;">
            <li><strong>Cyber Warrior</strong> (Agile tech specialist)</li>
            <li><strong>Space Ranger</strong> (Cosmic strategist)</li>
            <li><strong>Shadow Ninja</strong> (Disciplined stealth executor)</li>
            <li><strong>Arcane Scholar</strong> (Knowledge archivist)</li>
            <li><strong>Tech Engineer</strong> (Systems builder)</li>
          </ul>
        </div>
      </div>

      <div class="card card-accent-rose">
        <div class="badge badge-rose" style="margin-bottom: 6px;">STEP 2</div>
        <div class="card-title">Choose Pet</div>
        <div class="card-desc">
          Select initial companion species:
          <ul style="margin: 6px 0 0 14px; font-size: 11px;">
            <li><strong>Dragon</strong> (Fiery motivation)</li>
            <li><strong>Fox</strong> (Cunning & quick focus)</li>
            <li><strong>Cat</strong> (Calm & steady presence)</li>
            <li><strong>Owl</strong> (Wise study protector)</li>
            <li><strong>Robot</strong> (Algorithmic consistency)</li>
          </ul>
        </div>
      </div>

      <div class="card card-accent-purple">
        <div class="badge badge-purple" style="margin-bottom: 6px;">STEP 3</div>
        <div class="card-title">Choose Theme</div>
        <div class="card-desc">
          Select ambient UI color palette:
          <ul style="margin: 6px 0 0 14px; font-size: 11px;">
            <li><strong>Cyberpunk</strong> (Neon cyan & violet)</li>
            <li><strong>Fantasy</strong> (Gilded emerald & sapphire)</li>
            <li><strong>Minimal</strong> (Monochrome obsidian)</li>
            <li><strong>Space</strong> (Deep void & nebula)</li>
            <li><strong>Nature</strong> (Forest moss & earth)</li>
          </ul>
        </div>
      </div>

      <div class="card card-accent-amber">
        <div class="badge badge-amber" style="margin-bottom: 6px;">STEP 4</div>
        <div class="card-title">Welcome Ceremony</div>
        <div class="card-desc">
          Full-screen particle fanfare:
          <ul style="margin: 6px 0 0 14px; font-size: 11px;">
            <li><strong>100 XP</strong> instant level bootstrap</li>
            <li><strong>250 Gold</strong> starter treasury</li>
            <li>Title: <em>"New Challenger"</em></li>
            <li>Starter Room & Starter Pet Hatch</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="callout callout-info avoid-break">
      <div class="callout-title">Starter Quests Activated Immediately</div>
      <ul class="checklist">
        <li><span class="check-box check-done">✓</span> <strong>Choose Avatar</strong> (Auto-completed during Step 1)</li>
        <li><span class="check-box check-done">✓</span> <strong>Choose Pet</strong> (Auto-completed during Step 2)</li>
        <li><span class="check-box check-todo"></span> <strong>Complete First Task:</strong> Yields first combat damage burst + pet chirp.</li>
        <li><span class="check-box check-todo"></span> <strong>Complete First Focus Session:</strong> Unlocks custom atmospheric audio engine.</li>
        <li><span class="check-box check-todo"></span> <strong>Create First Goal Boss:</strong> Converts an intimidating real-life project into a slayable boss.</li>
      </ul>
    </div>

    <h2>3. Main Navigation & Command Dashboard</h2>
    <p>
      The application architecture comprises seven core views accessible via the primary left-rail navigation:
    </p>

    <div class="grid-4 avoid-break">
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">1</span> Dashboard</div>
        <div class="card-desc">Hero command center, pet vitals, active world boss, streaks, and today's roster.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">2</span> My Tasks</div>
        <div class="card-desc">Quest board with priority filters, recurring routines, and proof uploads.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">3</span> Focus Mode</div>
        <div class="card-desc">Fullscreen zen chamber with custom timer controls and 6 ambient soundscapes.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">4</span> Projects</div>
        <div class="card-desc">Repository-style workspace for files, roles, proof submission, and deadlines.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">5</span> Teams</div>
        <div class="card-desc">Guild roster, roles, team stats, live calls, and shared quests.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">6</span> Analytics</div>
        <div class="card-desc">GitHub-style heatmap, boss damage logs, weekly velocity, and pet growth curves.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">7</span> Profile</div>
        <div class="card-desc">Player showcase, titles, achievements, trophies, and sacred Pet Memorial.</div>
      </div>
      <div class="card" style="background: #f1f5f9; border-style: dashed;">
        <div class="card-title" style="color: #64748b;">🚫 Removed</div>
        <div class="card-desc">Shop & Inventory permanently excised to prioritize high-leverage workflows.</div>
      </div>
    </div>
  </div>

  <!-- ==================== TASK SYSTEM & ECONOMY ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 4 & 5</span>
      </div>
      <div class="strip-right">Task Engine & The 4-Pillar Economy</div>
    </div>

    <h1>4. Task System & Combat Completion Engine</h1>

    <div class="grid-2 avoid-break">
      <div>
        <h3>Task Taxonomy (6 Types)</h3>
        <table>
          <tr>
            <th>Type</th>
            <th>Description & Behavior</th>
          </tr>
          <tr>
            <td><span class="badge badge-slate">Normal Task</span></td>
            <td>Standard daily to-do; grants standard XP and gold.</td>
          </tr>
          <tr>
            <td><span class="badge badge-rose">Priority Task</span></td>
            <td>High-urgency; 1.5x XP multiplier and prominent UI badge.</td>
          </tr>
          <tr>
            <td><span class="badge badge-blue">Recurring Task</span></td>
            <td>Daily/weekly habits; maintains streaks and streak shields.</td>
          </tr>
          <tr>
            <td><span class="badge badge-purple">Focus Task</span></td>
            <td>Directly linked to a Focus Mode session with custom timer.</td>
          </tr>
          <tr>
            <td><span class="badge badge-emerald">Team Task</span></td>
            <td>Collaborative deliverable; requires team proof verification.</td>
          </tr>
          <tr>
            <td><span class="badge badge-amber">Boss Quest</span></td>
            <td>Deals direct damage to the active Goal Boss upon completion.</td>
          </tr>
        </table>
      </div>

      <div>
        <h3>Micro-Interaction Completion Sequence</h3>
        <p style="font-size: 11.5px; margin-bottom: 6px;">10 synchronized audio-visual events trigger upon checking a task:</p>
        <div class="flow-sequence avoid-break" style="flex-wrap: wrap;">
          <div class="flow-step active">1. Checkbox Click</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">2. Web Audio Chime</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">3. Canvas Confetti</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">4. Gold Coins Burst</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">5. XP Particles</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">6. Pet Reaction</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">7. Boss Damage</div>
          <div class="flow-arrow">➔</div>
          <div class="flow-step">8. Stats Update</div>
        </div>
      </div>
    </div>

    <h1>5. NSN Economy System: The 4-Pillar Progression Model</h1>
    <div class="callout callout-dark avoid-break">
      <div class="callout-title">Design Philosophy: Simplicity, Clarity, and High Reward</div>
      To eliminate cognitive fatigue, NSN strictly avoids currency bloat (no crystals, energy tokens, keys, tickets, or premium variants). The platform is governed by exactly <strong>four non-overlapping progression resources</strong>:
    </div>

    <div class="grid-4 avoid-break">
      <div class="card card-accent-primary">
        <div class="badge badge-blue" style="margin-bottom: 4px;">RESOURCE 1</div>
        <div class="card-title">XP (User Level)</div>
        <div class="card-desc">
          <strong>Personal growth.</strong><br>
          • <em>Never spent; only accumulates.</em><br>
          • Powers User Level curve.<br>
          • Unlocks titles, badges, and recognition.
        </div>
      </div>

      <div class="card card-accent-amber">
        <div class="badge badge-amber" style="margin-bottom: 4px;">RESOURCE 2</div>
        <div class="card-title">Gold (Main Spendable)</div>
        <div class="card-desc">
          <strong>Daily customization.</strong><br>
          • Earned frequently.<br>
          • Spent on pet food, pet cosmetics, profile banners, and atmosphere unlocks.
        </div>
      </div>

      <div class="card card-accent-cyan">
        <div class="badge badge-cyan" style="margin-bottom: 4px;">RESOURCE 3</div>
        <div class="card-title">Gems (Rare Prestige)</div>
        <div class="card-desc">
          <strong>Prestige achievements.</strong><br>
          • <em>Cannot be purchased.</em><br>
          • Sourced from boss kills, long streaks, and level 50 pets.<br>
          • Used for Pet Revival & exclusive FX.
        </div>
      </div>

      <div class="card card-accent-purple">
        <div class="badge badge-purple" style="margin-bottom: 4px;">RESOURCE 4</div>
        <div class="card-title">Pet XP (Evolution)</div>
        <div class="card-desc">
          <strong>Companion progression.</strong><br>
          • <em>Never spent; independent of User XP.</em><br>
          • Level 1 to 100.<br>
          • Drives 10-tier pet evolution.
        </div>
      </div>
    </div>
  </div>

  <!-- ==================== ECONOMY BREAKDOWN ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 5 (Cont.)</span>
      </div>
      <div class="strip-right">Currency Sources, Catalogs & Unified Loop</div>
    </div>

    <h2>Resource Sources & Earning Rates</h2>
    <div class="grid-2 avoid-break">
      <div>
        <h3>XP & Gold Earning Rates</h3>
        <table>
          <tr>
            <th>Productivity Action</th>
            <th>User XP</th>
            <th>Gold Reward</th>
            <th>Pet XP</th>
          </tr>
          <tr>
            <td><strong>Easy Task Completion</strong></td>
            <td>+25 XP</td>
            <td>+10 Gold</td>
            <td>+5 Pet XP</td>
          </tr>
          <tr>
            <td><strong>Medium Task Completion</strong></td>
            <td>+50 XP</td>
            <td>+25 Gold</td>
            <td>+10 Pet XP</td>
          </tr>
          <tr>
            <td><strong>Hard Task Completion</strong></td>
            <td>+100 XP</td>
            <td>+50 Gold</td>
            <td>+20 Pet XP</td>
          </tr>
          <tr>
            <td><strong>Focus Session Completed</strong></td>
            <td>+75 XP</td>
            <td>+30 Gold</td>
            <td>+15 Pet XP</td>
          </tr>
          <tr>
            <td><strong>World Boss Slain</strong></td>
            <td>+500 XP</td>
            <td>+100 Gold</td>
            <td>+100 Pet XP</td>
          </tr>
          <tr>
            <td><strong>Achievement Unlocked</strong></td>
            <td>+150 XP</td>
            <td>+50 Gold</td>
            <td>+25 Pet XP</td>
          </tr>
          <tr>
            <td><strong>Approved Team Task</strong></td>
            <td>+120 XP</td>
            <td>+60 Gold</td>
            <td>+25 Pet XP</td>
          </tr>
        </table>
      </div>

      <div>
        <h3>Rare Gem Sources & Prestige Costs</h3>
        <table>
          <tr>
            <th>Gem Source Milestone</th>
            <th>Reward</th>
          </tr>
          <tr>
            <td>World Boss Defeated</td>
            <td><span class="badge badge-cyan">+5 Gems</span></td>
          </tr>
          <tr>
            <td>Pet Reaches Level 50 Milestone</td>
            <td><span class="badge badge-cyan">+10 Gems</span></td>
          </tr>
          <tr>
            <td>100-Day Unbroken Streak Milestone</td>
            <td><span class="badge badge-cyan">+15 Gems</span></td>
          </tr>
          <tr>
            <td>Major Platform Achievement</td>
            <td><span class="badge badge-cyan">+5 Gems</span></td>
          </tr>
          <tr>
            <td>Final Project Approved by Reviewer</td>
            <td><span class="badge badge-cyan">+8 Gems</span></td>
          </tr>
        </table>

        <h3 style="margin-top: 10px;">Prestige Gem Utilization</h3>
        <div class="card card-accent-cyan" style="font-size: 11.5px;">
          • <strong>Rename Pet:</strong> 5 Gems<br>
          • <strong>Pet Revival (From Memorial):</strong> 50 Gems <em>(Restores neglected dead pet)</em><br>
          • <strong>Exclusive Profile Effects:</strong> 20 Gems <em>(Legendary borders, mythic name glows)</em><br>
          • <strong>Exclusive Themes:</strong> 30 Gems <em>(Celestial, Inferno, Void Themes)</em>
        </div>
      </div>
    </div>

    <h2>Gold Spending Catalogs</h2>
    <div class="grid-3 avoid-break">
      <div class="card card-accent-emerald">
        <div class="card-title">1. Pet Food Tiers</div>
        <p style="font-size: 11px; margin-bottom: 6px;">Keeps companion healthy and prevents mortality:</p>
        <ul style="font-size: 11px; margin-left: 14px;">
          <li><strong>Basic Kibble:</strong> 20 Gold (+25% hunger)</li>
          <li><strong>Premium Treat:</strong> 50 Gold (+60% hunger, +10% joy)</li>
          <li><strong>Legendary Feast:</strong> 100 Gold (Full hunger, +30% joy)</li>
        </ul>
      </div>

      <div class="card card-accent-purple">
        <div class="card-title">2. Pet Cosmetics</div>
        <p style="font-size: 11px; margin-bottom: 6px;">Purely visual customization for companions:</p>
        <ul style="font-size: 11px; margin-left: 14px;">
          <li><strong>Dragon Hat:</strong> 500 Gold</li>
          <li><strong>Robot Antenna:</strong> 600 Gold</li>
          <li><strong>Fox Cape:</strong> 750 Gold</li>
          <li><strong>Cyber Tail Effect:</strong> 1,000 Gold</li>
          <li><strong>Mystic Owl Wings:</strong> 1,200 Gold</li>
          <li><strong>Royal Dragon Crown:</strong> 1,500 Gold</li>
        </ul>
      </div>

      <div class="card card-accent-primary">
        <div class="card-title">3. Profile & Atmosphere</div>
        <p style="font-size: 11px; margin-bottom: 6px;">Profile badges & soundscape unlocks:</p>
        <ul style="font-size: 11px; margin-left: 14px;">
          <li><strong>Custom Title Color:</strong> 750 Gold</li>
          <li><strong>Cyber Neon Soundscape:</strong> 1,000 Gold</li>
          <li><strong>Profile Banner:</strong> 1,000 Gold</li>
          <li><strong>Ancient Library / Woodland:</strong> 1,500 Gold</li>
          <li><strong>Mountain Hearth / Space:</strong> 1,800 – 2,000 Gold</li>
          <li><strong>Name Glow Effect:</strong> 2,000 Gold</li>
        </ul>
      </div>
    </div>

    <h2>Team Economy: Verified Contribution Score</h2>
    <div class="callout callout-info avoid-break">
      <div class="callout-title">Contribution Score Formula & Anti-Gaming Rules</div>
      Contribution Score is <strong>not a spendable currency</strong>. It is a live statistical percentage measuring verified project deliverables (e.g., <em>Navneet: 85%</em>, <em>Rigger: 60%</em>, <em>Chubba: 72%</em>).
      <br><strong>Strict Gate:</strong> Contribution score increases <strong>only when the Project Leader explicitly approves submitted proof</strong>. It is never granted on assignment or preliminary submission.
    </div>

    <h2>The Core Unified Reward Loop</h2>
    <div class="flow-sequence avoid-break">
      <div class="flow-step active">Complete Task</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">+XP & +Gold</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">+Pet XP</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">Boss Damage</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">Pet Happiness ↑</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">Level Up & Unlocks</div>
    </div>
  </div>

  <!-- ==================== PET SYSTEM & EVOLUTION & MORTALITY ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 6 & 7</span>
      </div>
      <div class="strip-right">Virtual Companion, Evolution & Mortality Engine</div>
    </div>

    <h1>6. Pet Companion System & 10-Tier Evolution Hierarchy</h1>
    <p>
      Every user maintains one active companion pet that bonds with their productivity habits. Pets are fully reactive: clicking them triggers floating heart particles, a unique sound synthesis tone, and contextual dialogue.
    </p>

    <h3>The 10-Tier Evolution Matrix (Max Level 100)</h3>
    <table class="avoid-break">
      <tr>
        <th style="width: 14%;">Tier / Level</th>
        <th style="width: 20%;">Dragon Form</th>
        <th style="width: 20%;">Fox Form</th>
        <th style="width: 20%;">Robot Form</th>
        <th style="width: 26%;">Audio-Visual Evolution FX</th>
      </tr>
      <tr>
        <td><strong>Tier 1 (Lvl 1-9)</strong></td>
        <td>Baby Dragon</td>
        <td>Kit Fox</td>
        <td>Micro Drone</td>
        <td>Tiny chirp / beep, basic idle bounce animation.</td>
      </tr>
      <tr>
        <td><strong>Tier 2 (Lvl 10-19)</strong></td>
        <td>Young Dragon</td>
        <td>Swift Fox</td>
        <td>Spark Bot</td>
        <td>Spark flare, light footstep audio.</td>
      </tr>
      <tr>
        <td><strong>Tier 3 (Lvl 20-29)</strong></td>
        <td>Warrior Dragon</td>
        <td>Fierce Fox</td>
        <td>Armor Bot</td>
        <td>Armor plates, ember burst, aggressive stance.</td>
      </tr>
      <tr>
        <td><strong>Tier 4 (Lvl 30-39)</strong></td>
        <td>Ancient Dragon</td>
        <td>Silver Fox</td>
        <td>Cyber Mech</td>
        <td>Glow markings, resonant frequency hum.</td>
      </tr>
      <tr>
        <td><strong>Tier 5 (Lvl 40-49)</strong></td>
        <td>Elder Dragon</td>
        <td>Mystic Fox</td>
        <td>Quantum Drone</td>
        <td>Horns elongate, particle aura trails.</td>
      </tr>
      <tr>
        <td><strong>Tier 6 (Lvl 50-59)</strong></td>
        <td>Titan Dragon</td>
        <td>Spirit Fox</td>
        <td>Colossus Bot</td>
        <td>Deep seismic roar, shockwave step.</td>
      </tr>
      <tr>
        <td><strong>Tier 7 (Lvl 60-69)</strong></td>
        <td>Royal Dragon</td>
        <td>Celestial Kitsune</td>
        <td>Archon Unit</td>
        <td>Golden crown aura, chime arpeggios.</td>
      </tr>
      <tr>
        <td><strong>Tier 8 (Lvl 70-79)</strong></td>
        <td>Void Dragon</td>
        <td>Eclipse Fox</td>
        <td>Singularity Core</td>
        <td>Dark matter vortex, bass drop synthesizer.</td>
      </tr>
      <tr>
        <td><strong>Tier 9 (Lvl 80-89)</strong></td>
        <td>Celestial Dragon</td>
        <td>Solar Fox</td>
        <td>Supernova Matrix</td>
        <td>Starlight wings, crystalline halo.</td>
      </tr>
      <tr>
        <td><strong>Tier 10 (Lvl 90-100)</strong></td>
        <td><strong style="color: #7c3aed;">Mythic Dragon</strong></td>
        <td><strong style="color: #7c3aed;">Mythic Kitsune</strong></td>
        <td><strong style="color: #7c3aed;">Omega AI Deity</strong></td>
        <td>Full-screen cosmic constellation, mythic profile banner.</td>
      </tr>
    </table>

    <h1>7. Pet Feeding, Hunger & Permanent Death Engine</h1>
    <div class="callout callout-danger avoid-break">
      <div class="callout-title">⚠️ Tamagotchi Mortality & Pet Revival Engine</div>
      Pets require food units purchased with Gold. If the user neglects their tasks, their companion suffers real, irreversible consequences. However, true heroes can resurrect a fallen pet from the Memorial for <strong>50 Rare Gems</strong>.
    </div>

    <div class="grid-3 avoid-break">
      <div class="card card-accent-emerald">
        <div class="card-title">Day 0 – 2: Optimal Vitals</div>
        <div class="card-desc">
          • Happiness: 80% – 100%<br>
          • Hunger: Satisfied via Gold food.<br>
          • Pet cheers, grants +10% bonus XP on all quest completions.
        </div>
      </div>

      <div class="card card-accent-amber">
        <div class="card-title">Day 3 – 4: Sickness & Sadness</div>
        <div class="card-desc">
          • Health drops by 20% daily.<br>
          • Animations become sluggish, weeping icons appear.<br>
          • Urgent alerts: <em>"Your Dragon misses you terribly!"</em>
        </div>
      </div>

      <div class="card card-accent-rose">
        <div class="card-title">Day 5: Death & Revival</div>
        <div class="card-desc">
          • Pet reaches 0 HP and permanently dies.<br>
          • Tombstone created in <strong>Pet Memorial</strong>.<br>
          • <strong>Revival Option:</strong> 50 Gems restores pet back to life!
        </div>
      </div>
    </div>
  </div>

  <!-- ==================== BOSS BATTLES & FOCUS MODE ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 8 & 9</span>
      </div>
      <div class="strip-right">Goal Bosses & Fullscreen Focus Mode</div>
    </div>

    <h1>8. Goal Boss Battles & Battle Interface</h1>
    <p>
      In NSN, major daunting goals (e.g. preparing for final exams, shipping an MVP, finishing a thesis) are transformed into formidable World Bosses with animated health bars, phase shifts, and devastating abilities.
    </p>

    <div class="grid-2 avoid-break">
      <div>
        <h3>Canonical World Bosses</h3>
        <table>
          <tr>
            <th>Boss Name</th>
            <th>Thematic Representation</th>
            <th>Special Ability</th>
          </tr>
          <tr>
            <td><strong style="color: #0284c7;">React Overlord</strong></td>
            <td>Complex frontend architecture / state bugs</td>
            <td><em>Render Storm:</em> Increases task difficulty</td>
          </tr>
          <tr>
            <td><strong style="color: #7c3aed;">Procrastination Hydra</strong></td>
            <td>Distraction & delayed execution</td>
            <td><em>Regeneration:</em> Recovers 5% HP if idle for 48h</td>
          </tr>
          <tr>
            <td><strong style="color: #d97706;">Exam Titan</strong></td>
            <td>Academic tests & certifications</td>
            <td><em>Time Pressure:</em> Imposes hard countdown</td>
          </tr>
          <tr>
            <td><strong style="color: #dc2626;">Deadline Reaper</strong></td>
            <td>Imminent deliverable cutoffs</td>
            <td><em>Scythe Slash:</em> Drains streak freeze shield</td>
          </tr>
          <tr>
            <td><strong style="color: #059669;">Distraction King</strong></td>
            <td>Social media & context switching</td>
            <td><em>Notification Siren:</em> Distracts pet companion</td>
          </tr>
        </table>
      </div>

      <div>
        <h3>Active Boss Battle HUD Specifications</h3>
        <div class="card card-accent-rose" style="background: #0f172a; color: #e2e8f0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 10px; font-weight: 800; color: #f43f5e; letter-spacing: 1.5px; text-transform: uppercase;">ACTIVE WORLD BOSS</span>
            <span class="badge badge-rose">Phase II / III</span>
          </div>
          <div style="font-size: 16px; font-weight: 800; color: #ffffff;">Glitch Hydra of Procrastination</div>
          <div style="font-size: 11px; color: #94a3b8; margin: 4px 0 10px;">Subtasks deal direct physical hits; milestone completions deal Critical Crushes (3x).</div>
          
          <div style="background: #1e293b; height: 16px; border-radius: 8px; overflow: hidden; position: relative; border: 1px solid #334155;">
            <div style="width: 55%; height: 100%; background: linear-gradient(90deg, #f43f5e, #fb7185); box-shadow: 0 0 12px #f43f5e;"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 10.5px; color: #94a3b8; margin-top: 4px;">
            <span>HP: 2,750 / 5,000</span>
            <span>Reward: +500 XP, +100G, +5 Gems</span>
          </div>
        </div>
      </div>
    </div>

    <h1>9. Focus Mode & 6 Atmospheric Soundscapes</h1>
    <div class="callout callout-info avoid-break">
      <div class="callout-title">Fullscreen Distraction-Free Philosophy</div>
      Focus Mode strips away all navigation, notifications, sidebars, and chatter. Only the active task title, custom timer, atmosphere selector, and real-time session stats remain visible.
    </div>

    <h3>Custom Freeform Timer Architecture</h3>
    <p>
      Unlike rigid Pomodoro apps that force 25-minute blocks, NSN empowers users with freeform <strong>Hours, Minutes, and Seconds</strong> inputs to match real-world workflows without constraints.
    </p>

    <div class="grid-3 avoid-break">
      <div class="card card-accent-cyan">
        <div class="card-title">Rainy Cafe (Default)</div>
        <div class="card-desc">• Rooftop rain loop • Cafe murmurs • Warm lighting • Free</div>
      </div>
      <div class="card card-accent-purple">
        <div class="card-title">Cyber Neon (1,000G)</div>
        <div class="card-desc">• Synth hum • Futuristic city audio • Mechanical keyboard clatter</div>
      </div>
      <div class="card card-accent-amber">
        <div class="card-title">Ancient Library (1,500G)</div>
        <div class="card-desc">• Cathedral reverb • Parchment turning • Grandfather clock</div>
      </div>
      <div class="card card-accent-blue">
        <div class="card-title">Deep Space (2,000G)</div>
        <div class="card-desc">• Cosmic drone • Drifting starfield • Silent void acoustic isolation</div>
      </div>
      <div class="card card-accent-emerald">
        <div class="card-title">Woodland Flow (1,500G)</div>
        <div class="card-desc">• Mountain stream • Pine wind rustle • Distant birdsong</div>
      </div>
      <div class="card card-accent-rose">
        <div class="card-title">Mountain Hearth (1,800G)</div>
        <div class="card-desc">• Fireplace crackle • Flickering embers • Blizzard ambience</div>
      </div>
    </div>
  </div>

  <!-- ==================== ANALYTICS & PROFILE ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 10 & 11</span>
      </div>
      <div class="strip-right">Visual Analytics & Player Profile</div>
    </div>

    <h1>10. Visual Analytics & Reporting Suite</h1>
    <p>
      NSN delivers high-impact visual intelligence across nine interconnected charts and heatmaps, transforming work history into proud trophies of effort.
    </p>

    <div class="grid-3 avoid-break">
      <div class="card">
        <div class="card-title"><span class="badge badge-emerald">1</span> Productivity Heatmap</div>
        <div class="card-desc">GitHub-style 365-day grid tracking completion density and streak intensity.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">2</span> Weekly Tasks Graph</div>
        <div class="card-desc">Bar distribution tracking daily planned vs. actual quest completions.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-purple">3</span> Monthly Progress Trend</div>
        <div class="card-desc">Smooth spline chart tracking overall XP velocity and task velocity over 30 days.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-cyan">4</span> Focus Time Log</div>
        <div class="card-desc">Cumulative deep-work minutes logged across all 6 atmospheric chambers.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-rose">5</span> Boss Damage Graph</div>
        <div class="card-desc">Cumulative hit points stripped from World Bosses via task completions.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-amber">6</span> Pet Growth Curve</div>
        <div class="card-desc">Pet XP trajectory mapped against the 10-tier evolution milestones.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-slate">7</span> Streak History</div>
        <div class="card-desc">Historical longest streaks and freeze shield utilization events.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-blue">8</span> Team Contributions</div>
        <div class="card-desc">Radar breakdown of verified task completions across team roles.</div>
      </div>
      <div class="card">
        <div class="card-title"><span class="badge badge-purple">9</span> Project Velocity</div>
        <div class="card-desc">Burndown metrics and proof approval lead times per repository.</div>
      </div>
    </div>

    <h1>11. Profile System & Achievement Matrix</h1>
    <div class="grid-2 avoid-break">
      <div>
        <h3>Profile Architecture Elements</h3>
        <ul>
          <li><strong>Hero Avatar & Title:</strong> Active class, custom title banner, level border.</li>
          <li><strong>Active Companion Showcase:</strong> Evolution stage, happiness, hunger bar.</li>
          <li><strong>Trophy & Badge Showcase:</strong> Highlighted top 6 rarest achievements.</li>
          <li><strong>Boss Trophy Wall:</strong> Display of slain World Bosses with defeat timestamps.</li>
          <li><strong>Pet Memorial:</strong> Permanent resting hall with 50-Gem revival option.</li>
          <li><strong>7-Digit NSN ID:</strong> Prominent copy button for friend connections.</li>
        </ul>
      </div>

      <div>
        <h3>Achievement Hierarchy Matrix</h3>
        <table>
          <tr>
            <th>Category</th>
            <th>Sample Unlocks</th>
          </tr>
          <tr>
            <td><strong>Task Milestones</strong></td>
            <td>First Task • Century Club (100 Tasks) • Task Titan (1,000 Tasks)</td>
          </tr>
          <tr>
            <td><strong>Focus Milestones</strong></td>
            <td>Zen Disciple (10h) • Deep Space Voyager (50h) • Flow Master (100h)</td>
          </tr>
          <tr>
            <td><strong>Boss Milestones</strong></td>
            <td>First Blood • Hydra Slayer • Overlord Executioner</td>
          </tr>
          <tr>
            <td><strong>Pet Milestones</strong></td>
            <td>First Evolution • Bond of Steel • Mythic Ascendant (Lvl 100)</td>
          </tr>
          <tr>
            <td><strong>Project & Team</strong></td>
            <td>Team Founder • Trusted Reviewer • Repo Champion</td>
          </tr>
        </table>
      </div>
    </div>
  </div>

  <!-- ==================== SOCIAL, TEAMS & PROJECTS ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 12, 13 & 14</span>
      </div>
      <div class="strip-right">Social Fabric, Teams & Repository Projects</div>
    </div>

    <h1>12. Social Fabric & 7-Digit NSN ID Engine</h1>
    <p>
      NSN creates friction-free social onboarding using a unique, human-friendly <strong>7-Digit NSN ID</strong> (e.g., <code>#483-7291</code>). Users never need complex URLs or fragile username hashes.
    </p>

    <div class="grid-4 avoid-break">
      <div class="card">
        <div class="badge badge-cyan" style="margin-bottom: 4px;">STEP 1</div>
        <div class="card-title">Search ID</div>
        <div class="card-desc">Type 7 digits into quick search bar. Real-time debounce query.</div>
      </div>
      <div class="card">
        <div class="badge badge-blue" style="margin-bottom: 4px;">STEP 2</div>
        <div class="card-title">Send Request</div>
        <div class="card-desc">Instant WebSocket notification dispatched to target player.</div>
      </div>
      <div class="card">
        <div class="badge badge-purple" style="margin-bottom: 4px;">STEP 3</div>
        <div class="card-title">Mutual Accept</div>
        <div class="card-desc">Two-way encrypted social connection established in database.</div>
      </div>
      <div class="card">
        <div class="badge badge-emerald" style="margin-bottom: 4px;">STEP 4</div>
        <div class="card-title">Co-Op Play</div>
        <div class="card-desc">Direct messaging, team recruitment, and co-op raid challenges.</div>
      </div>
    </div>

    <h1>13. Team System & Role Architecture</h1>
    <p>
      Teams represent self-governing guilds designed for hackathons, engineering squads, college study groups, and startups.
    </p>

    <div class="grid-2 avoid-break">
      <div>
        <h3>Specialized Team Roles</h3>
        <table>
          <tr>
            <th>Role</th>
            <th>Domain & Purpose</th>
          </tr>
          <tr>
            <td><span class="badge badge-blue">Frontend</span></td>
            <td>Client application architecture, styling, and UX fidelity.</td>
          </tr>
          <tr>
            <td><span class="badge badge-emerald">Backend</span></td>
            <td>Database schemas, API endpoints, and server infrastructure.</td>
          </tr>
          <tr>
            <td><span class="badge badge-purple">AI / ML</span></td>
            <td>Model training, LLM orchestration, and smart task breakdown.</td>
          </tr>
          <tr>
            <td><span class="badge badge-rose">UI / UX</span></td>
            <td>Design systems, Figma flows, wireframing, and micro-animations.</td>
          </tr>
          <tr>
            <td><span class="badge badge-amber">Research</span></td>
            <td>Literature review, competitive benchmarking, and whitepapers.</td>
          </tr>
          <tr>
            <td><span class="badge badge-cyan">Presentation</span></td>
            <td>Pitch decks, demo videos, and final stakeholder briefings.</td>
          </tr>
          <tr>
            <td><span class="badge badge-slate">Custom</span></td>
            <td>Configurable bespoke roles with custom permission matrices.</td>
          </tr>
        </table>
      </div>

      <div>
        <h3>Team Feature Set</h3>
        <div class="card card-accent-primary">
          <ul style="font-size: 12px; margin-left: 14px;">
            <li><strong>Team Identity:</strong> Custom crest/logo, motto, and guild level.</li>
            <li><strong>Shared Quests:</strong> Cooperative milestones that contribute to the entire team's XP pool.</li>
            <li><strong>Leaderboard Rank:</strong> Weekly guild productivity contests.</li>
            <li><strong>Team Stats:</strong> Aggregated focus hours and task completion velocity.</li>
            <li><strong>Role-Based Access:</strong> Leaders assign permissions for proof review and meeting scheduling.</li>
          </ul>
        </div>
      </div>
    </div>

    <h1>14. Project System: The Second Major Pillar</h1>
    <div class="callout callout-dark avoid-break">
      <div class="callout-title">Repository-Style Architecture</div>
      Projects in NSN function like living software repositories. A project contains its own members, role assignments, task backlog, file directory, status updates, scheduled meetings, and documentation wikis.
    </div>

    <div class="grid-5 avoid-break">
      <div class="card"><div class="badge badge-purple" style="margin-bottom: 4px;">ARCHETYPE 1</div><div class="card-title">Hackathon</div><div class="card-desc">High-velocity 48h sprints with live demo deadlines.</div></div>
      <div class="card"><div class="badge badge-blue" style="margin-bottom: 4px;">ARCHETYPE 2</div><div class="card-title">College</div><div class="card-desc">Semester course projects, lab submissions, and study teams.</div></div>
      <div class="card"><div class="badge badge-cyan" style="margin-bottom: 4px;">ARCHETYPE 3</div><div class="card-title">School</div><div class="card-desc">Homework clubs and guided group deliverables.</div></div>
      <div class="card"><div class="badge badge-emerald" style="margin-bottom: 4px;">ARCHETYPE 4</div><div class="card-title">Personal</div><div class="card-desc">Solo indie venture, learning roadmaps, and fitness goals.</div></div>
      <div class="card"><div class="badge badge-slate" style="margin-bottom: 4px;">ARCHETYPE 5</div><div class="card-title">Custom</div><div class="card-desc">Flexible schema for startups and bespoke workflows.</div></div>
    </div>
  </div>

  <!-- ==================== PROOF SUBMISSION & MEETINGS ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 15 & 16</span>
      </div>
      <div class="strip-right">Proof Verification Pipeline & Integrated Meetings</div>
    </div>

    <h1>15. Proof Submission & Review Verification Pipeline</h1>
    <p>
      To prevent gaming the gamification system, team and project tasks require <strong>tangible proof of completion</strong>. Rewards (XP, Gold, Pet Happiness, Boss Damage) are strictly held in escrow until a project leader or designated reviewer approves the submission.
    </p>

    <div class="flow-sequence avoid-break">
      <div class="flow-step">1. Member clicks "Mark Complete"</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">2. Upload Proof / Links</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step active">3. Status: Pending Review</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">4. Leader Inspects Artifact</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">5. Decision: Approve / Reject</div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">6. Escrow Released: XP & Gold</div>
    </div>

    <div class="grid-2 avoid-break">
      <div>
        <h3>Supported Proof Upload Formats</h3>
        <table>
          <tr>
            <th>Format</th>
            <th>Supported Inputs</th>
          </tr>
          <tr>
            <td><strong>Documents</strong></td>
            <td>PDF reports, documentation briefs, spreadsheets</td>
          </tr>
          <tr>
            <td><strong>Visual Media</strong></td>
            <td>PNG, JPG, SVG screenshots, mockups, design diagrams</td>
          </tr>
          <tr>
            <td><strong>Video & Audio</strong></td>
            <td>MP4 demo screencasts, Loom recordings, audio memos</td>
          </tr>
          <tr>
            <td><strong>External Links</strong></td>
            <td>GitHub PR/commit, Google Drive, Figma, Notion links</td>
          </tr>
        </table>
      </div>

      <div>
        <h3>Review Decision States</h3>
        <div class="card" style="margin-bottom: 8px;">
          <span class="badge badge-amber">PENDING REVIEW</span>
          <p style="font-size: 11.5px; margin: 4px 0 0;">Task marked done by assignee. Notification sent to reviewer inbox.</p>
        </div>
        <div class="card" style="margin-bottom: 8px;">
          <span class="badge badge-emerald">APPROVED</span>
          <p style="font-size: 11.5px; margin: 4px 0 0;">Work verified. XP & Gold credited. Pet celebration triggered. Boss takes damage.</p>
        </div>
        <div class="card" style="margin-bottom: 8px;">
          <span class="badge badge-purple">CHANGES REQUESTED</span>
          <p style="font-size: 11.5px; margin: 4px 0 0;">Reviewer leaves critique note. Task reverts to in-progress with feedback flag.</p>
        </div>
        <div class="card">
          <span class="badge badge-rose">REJECTED</span>
          <p style="font-size: 11.5px; margin: 4px 0 0;">Insufficient evidence or missed deadline. No rewards awarded.</p>
        </div>
      </div>
    </div>

    <h1>16. Team Communication, Real-Time Chat & Meetings</h1>
    <p>
      NSN embeds real-time squad chat, drag-and-drop media sharing, and collaborative meeting minutes directly within project workspaces, keeping communication lightweight, instant, and unified.
    </p>

    <div class="grid-4 avoid-break">
      <div class="card card-accent-primary">
        <div class="card-title">Real-Time Team Chat</div>
        <div class="card-desc">Django Channels WebSocket messaging channels for instant team and project sync.</div>
      </div>
      <div class="card card-accent-cyan">
        <div class="card-title">Media & File Sharing</div>
        <div class="card-desc">Instant sharing of screenshots, design diagrams, PDFs, and code snippets.</div>
      </div>
      <div class="card card-accent-emerald">
        <div class="card-title">Shared Meeting Notes</div>
        <div class="card-desc">Collaborative live markdown editor with automated attendance tracking.</div>
      </div>
      <div class="card card-accent-amber">
        <div class="card-title">Action Items</div>
        <div class="card-desc">One-click creation of project tasks directly from highlighted meeting minutes.</div>
      </div>
    </div>
  </div>

  <!-- ==================== RESUME SHOWCASE & TECH STACK ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 17</span>
      </div>
      <div class="strip-right">Technical Architecture & Resume Showcase</div>
    </div>

    <h1>17. Engineering Architecture & Resume Demonstration Goals</h1>
    <p>
      NSN is engineered to serve as a world-class demonstration of modern full-stack systems engineering, distributed architecture, and advanced UI/UX craftsmanship.
    </p>

    <table class="avoid-break">
      <tr>
        <th style="width: 25%;">Target Capability</th>
        <th style="width: 35%;">Implementation Architecture</th>
        <th style="width: 40%;">Resume & Portfolio Impact</th>
      </tr>
      <tr>
        <td><strong>Authentication & RBAC</strong></td>
        <td>Django REST Framework SimpleJWT, refresh token rotation, custom permissions.</td>
        <td>Demonstrates secure enterprise identity management and role authorization.</td>
      </tr>
      <tr>
        <td><strong>High-Volume REST APIs</strong></td>
        <td>Clean layered Django apps (`accounts`, `tasks`, `pets`, `projects`, `teams`).</td>
        <td>Demonstrates clean API design, serialization, validation, and status codes.</td>
      </tr>
      <tr>
        <td><strong>Real-Time WebSockets</strong></td>
        <td>Django Channels 4, ASGI Daphne, Redis channel layer for events and chat.</td>
        <td>Demonstrates bidirectional event-driven systems and state synchronization.</td>
      </tr>
      <tr>
        <td><strong>Proof File Uploads</strong></td>
        <td>Multipart handling with signed S3 URLs / validated local storage streaming.</td>
        <td>Demonstrates production media handling, MIME verification, and virus checking.</td>
      </tr>
      <tr>
        <td><strong>Project & Repo State</strong></td>
        <td>Hierarchical project schemas with activity feeds, milestones, and audit trails.</td>
        <td>Demonstrates complex relational database design and optimistic UI updates.</td>
      </tr>
      <tr>
        <td><strong>Real-Time Chat & Media</strong></td>
        <td>Django Channels 4 WebSockets for instant squad chat with drag-and-drop media sharing and Web Audio API synthesis.</td>
        <td>Demonstrates real-time event-driven messaging, multimedia file handling, and browser audio engineering.</td>
      </tr>
      <tr>
        <td><strong>Pure 4-Pillar Economy</strong></td>
        <td>Decoupled XP engine, Tamagotchi health timers, Boss combat math, and 50-Gem Revival.</td>
        <td>Demonstrates mathematical modeling, cron schedulers, and game loop design.</td>
      </tr>
      <tr>
        <td><strong>Visual Analytics</strong></td>
        <td>Canvas-rendered 365-day heatmaps, SVG trajectory charts, and velocity radars.</td>
        <td>Demonstrates high-performance data visualization without heavy bloated libraries.</td>
      </tr>
    </table>

    <h2>Technical Stack Mapping</h2>
    <div class="grid-4 avoid-break">
      <div class="card">
        <div class="badge badge-emerald" style="margin-bottom: 4px;">BACKEND</div>
        <div style="font-weight: 700;">Django 4.2 + DRF</div>
        <div style="font-size: 11px; color: #64748b;">Python 3.12, SimpleJWT, Celery, Daphne ASGI</div>
      </div>
      <div class="card">
        <div class="badge badge-cyan" style="margin-bottom: 4px;">FRONTEND</div>
        <div style="font-weight: 700;">React 19 + Vite</div>
        <div style="font-size: 11px; color: #64748b;">Tailwind CSS v4, Lucide Icons, Canvas Confetti</div>
      </div>
      <div class="card">
        <div class="badge badge-purple" style="margin-bottom: 4px;">AUDIO & FX</div>
        <div style="font-weight: 700;">Web Audio API</div>
        <div style="font-size: 11px; color: #64748b;">Procedural synth engine, harmonic chimes, rain noise</div>
      </div>
      <div class="card">
        <div class="badge badge-amber" style="margin-bottom: 4px;">DATA & CACHE</div>
        <div style="font-weight: 700;">SQLite / Postgres + Redis</div>
        <div style="font-size: 11px; color: #64748b;">Redis Channel Layer for live meetings & raids</div>
      </div>
    </div>
  </div>

  <!-- ==================== ENGINEERING ROADMAP ==================== -->
  <div class="document-page page-break">
    <div class="doc-header-strip">
      <div class="strip-left">
        <span>NSN Implementation Plan</span>
        <span class="strip-badge">Section 18</span>
      </div>
      <div class="strip-right">Implementation Phases & Sprints</div>
    </div>

    <h1>18. Step-by-Step Engineering Implementation Roadmap</h1>
    <p>
      The technical execution is partitioned into seven rigorous implementation phases, each delivering verified functional increments.
    </p>

    <div class="grid-2 avoid-break">
      <div class="card card-accent-rose">
        <div class="card-title">Phase 1: Codebase Streamlining & Refactoring</div>
        <div class="card-desc">
          • Permanently decommission and purge Shop & Inventory apps/components.<br>
          • Update database schemas to implement the 4 pure currencies (XP, Gold, Gems, Pet XP).<br>
          • Establish clean unified 7-view navigation in frontend.
        </div>
      </div>

      <div class="card card-accent-cyan">
        <div class="card-title">Phase 2: 10-Tier Pet Evolution & Feeding Engine</div>
        <div class="card-desc">
          • Implement 100-level evolution thresholds (10 tiers) with visual/audio states.<br>
          • Build Gold feeding tiers (Basic 20G, Premium 50G, Legendary 100G).<br>
          • Build 3-day sickness and 5-day mortality cron jobs with 50-Gem Revival from Memorial.
        </div>
      </div>

      <div class="card card-accent-amber">
        <div class="card-title">Phase 3: World Boss Engine & Custom Focus Mode</div>
        <div class="card-desc">
          • Build dynamic World Boss models with phased abilities and animated HP.<br>
          • Wire subtask combat damage bursts, Gold rewards, and +5 Gem boss defeat drops.<br>
          • Implement fullscreen Focus Mode with custom H/M/S inputs and Gold atmosphere unlocks.
        </div>
      </div>

      <div class="card card-accent-blue">
        <div class="card-title">Phase 4: Social Core & 7-Digit NSN ID System</div>
        <div class="card-desc">
          • Generate unique deterministic 7-digit IDs on user registration.<br>
          • Build instant ID search, debounce querying, and WebSocket invite notifications.<br>
          • Establish mutual friends list and direct messaging channels.
        </div>
      </div>

      <div class="card card-accent-purple">
        <div class="card-title">Phase 5: Team Guilds & Repository Projects</div>
        <div class="card-desc">
          • Implement Team hierarchy with specialized roles (Frontend, Backend, AI, etc.).<br>
          • Build repo-style Project structure (Tasks, Files, Updates, Deadlines).<br>
          • Implement multi-format Proof Submission & verified Contribution Score pipeline.
        </div>
      </div>

      <div class="card card-accent-emerald">
        <div class="card-title">Phase 6: Team Chat, Media Sharing & Meetings</div>
        <div class="card-desc">
          • Embed WebSocket real-time squad chat and media/file sharing within projects.<br>
          • Implement collaborative live meeting minutes and automated attendance logs.<br>
          • Convert meeting action items into project tasks in one click.
        </div>
      </div>
    </div>

    <div class="card card-accent-primary avoid-break" style="margin-top: 14px;">
      <div class="card-title">Phase 7: Comprehensive Analytics, Polish & Deployment</div>
      <div class="card-desc">
        • Wire 365-day GitHub-style productivity heatmap with interactive tooltips.<br>
        • Implement velocity trend charts, boss damage metrics, and streak tracking.<br>
        • Dockerize backend and frontend with production Daphne ASGI configuration, ready for live portfolio deployment.
      </div>
    </div>

    <div class="callout callout-info avoid-break" style="margin-top: 18px;">
      <div class="callout-title">Final Implementation Deliverable Summary</div>
      The finalized NSN platform bridges the emotional pull of an addictive virtual pet RPG with the robust utility of modern project management and team collaboration software.
    </div>
  </div>

</body>
</html>
"""

# Write HTML file
with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print("HTML successfully generated.")

# Compile HTML to PDF using Chrome Headless via short path
chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
if not os.path.exists(chrome_path):
    chrome_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

short_html = get_short_path(html_path)
short_pdf_docs = get_short_path(docs_dir) + "\\NSN_Implementation_Plan.pdf"
short_pdf_root = get_short_path(workspace_dir) + "\\NSN_Implementation_Plan.pdf"

print("Compiling PDF via browser headless engine...")
cmd = [
    chrome_path,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--run-all-compositor-stages-before-draw",
    f"--print-to-pdf={short_pdf_docs}",
    short_html
]

res = subprocess.run(cmd, capture_output=True)
if res.returncode == 0 and os.path.exists(pdf_path_docs):
    size = os.path.getsize(pdf_path_docs)
    print(f"PDF generated successfully at docs ({size} bytes)")
    
    # Also write a copy to the root workspace
    shutil.copyfile(pdf_path_docs, pdf_path_root)
    print("PDF copy placed at root workspace.")
else:
    print(f"Error compiling PDF: {res.stderr.decode('utf-8', errors='ignore')}")
