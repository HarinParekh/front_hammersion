import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import useEmployees from "../hooks/useEmployees";

const generateShareCode = (source = "webcam") => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${source === "screen" ? "SCR" : "CAM"}-${num}`;
};

const formatDuration = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

function LiveWebcam() {
  const { employees } = useEmployees();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCode = searchParams.get("code") || "";
  const initialEmployeeId = searchParams.get("employee") || "";
  const initialSource = searchParams.get("source") === "screen" ? "screen" : "webcam";

  // Add-code -> Share flow state
  const [shareSource, setShareSource] = useState(initialSource); // "webcam" | "screen"
  const [codeInput, setCodeInput] = useState(initialCode);
  const [selectedEmpId, setSelectedEmpId] = useState(initialEmployeeId);
  const [activeCode, setActiveCode] = useState(initialCode ? initialCode.trim().toUpperCase() : "");
  const [codeError, setCodeError] = useState("");

  // Stream & viewer state
  const [streamMode, setStreamMode] = useState("idle"); // "idle" | "webcam" | "screen" | "demo-webcam" | "demo-screen"
  const [isPaused, setIsPaused] = useState(false);
  const [streamError, setStreamError] = useState("");
  const [cameraLabel, setCameraLabel] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [viewMode, setViewMode] = useState("single"); // "single" | "grid"
  const [copiedType, setCopiedType] = useState(""); // "code" | "link" | ""
  const [snapshotUrl, setSnapshotUrl] = useState("");
  const [sharedSessions, setSharedSessions] = useState([]);

  const videoRef = useRef(null);
  const demoCanvasRef = useRef(null);
  const viewerContainerRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const demoTimerRef = useRef(null);

  // Default to first online employee once loaded if none selected
  useEffect(() => {
    if (!selectedEmpId && employees.length > 0) {
      const firstOnline = employees.find((e) => e.status === "online") || employees[0];
      setSelectedEmpId(firstOnline.id);
    }
  }, [employees, selectedEmpId]);

  const selectedEmployee =
    employees.find((emp) => emp.id === selectedEmpId) || null;

  // Live duration timer while streaming
  useEffect(() => {
    if (streamMode === "idle" || isPaused) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [streamMode, isPaused]);

  // Attach MediaStream to <video> whenever streamMode changes to a live media stream
  useEffect(() => {
    if (
      (streamMode === "webcam" || streamMode === "screen") &&
      videoRef.current &&
      mediaStreamRef.current
    ) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [streamMode, viewMode]);

  // Animated demo feed fallback for both webcam & screen-share preview modes
  useEffect(() => {
    const isDemoMode = streamMode === "demo-webcam" || streamMode === "demo-screen";
    if (!isDemoMode) {
      if (demoTimerRef.current) {
        clearInterval(demoTimerRef.current);
        demoTimerRef.current = null;
      }
      return undefined;
    }

    let frame = 0;
    const drawFrame = () => {
      const canvas = demoCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { width, height } = canvas;
      if (!isPaused) frame += 1;

      if (streamMode === "demo-screen") {
        // Simulated desktop workspace screen-share preview
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, width, height);

        // Top OS / Browser bar
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, 0, width, 42);
        ["#ef4444", "#f59e0b", "#22c55e"].forEach((color, idx) => {
          ctx.beginPath();
          ctx.arc(24 + idx * 18, 21, 5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 13px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(
          `${selectedEmployee ? selectedEmployee.name : "Employee"} — Live Screen Session (${activeCode || "N/A"})`,
          88,
          26
        );
        ctx.textAlign = "right";
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px monospace";
        ctx.fillText(new Date().toLocaleTimeString(), width - 20, 25);

        // Left sidebar panel
        ctx.fillStyle = "#111827";
        ctx.fillRect(18, 58, 190, height - 78);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(18, 58, 190, height - 78);
        ctx.fillStyle = "#818cf8";
        ctx.font = "700 12px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("ACTIVE WORKSPACE", 32, 84);
        const files = ["App.js", "LiveWebcam.js", "employeeService.js", "AdminDashboard.js"];
        files.forEach((file, idx) => {
          ctx.fillStyle = idx === 1 ? "rgba(99, 102, 241, 0.25)" : "transparent";
          ctx.fillRect(26, 98 + idx * 32, 174, 26);
          ctx.fillStyle = idx === 1 ? "#e0e7ff" : "#94a3b8";
          ctx.font = "12px monospace";
          ctx.fillText(file, 36, 115 + idx * 32);
        });

        // Main active task window
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(224, 58, width - 242, height - 78);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(224, 58, width - 242, height - 78);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 16px sans-serif";
        ctx.fillText(
          selectedEmployee ? selectedEmployee.currentTask : "Screen Sharing Active",
          246,
          92
        );

        // Simulated code / activity lines
        const widths = [320, 420, 260, 460, 380, 290, 410];
        widths.forEach((barW, idx) => {
          const y = 122 + idx * 34;
          ctx.fillStyle = idx === (Math.floor(frame / 12) % widths.length) ? "#4f46e5" : "#334155";
          ctx.fillRect(246, y, barW, 12);
          ctx.fillStyle = "#475569";
          ctx.fillRect(246, y + 16, Math.max(120, barW - 90), 6);
        });

        // Animated mouse pointer
        const cursorX = 340 + Math.sin(frame * 0.07) * 140;
        const cursorY = 220 + Math.cos(frame * 0.05) * 90;
        ctx.beginPath();
        ctx.moveTo(cursorX, cursorY);
        ctx.lineTo(cursorX + 14, cursorY + 12);
        ctx.lineTo(cursorX + 6, cursorY + 13);
        ctx.lineTo(cursorX + 10, cursorY + 22);
        ctx.lineTo(cursorX + 6, cursorY + 24);
        ctx.lineTo(cursorX + 2, cursorY + 15);
        ctx.lineTo(cursorX - 2, cursorY + 20);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        return;
      }

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle animated grid
      ctx.strokeStyle = "rgba(99, 102, 241, 0.16)";
      ctx.lineWidth = 1;
      const offset = (frame * 1.5) % 40;
      for (let x = offset; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = offset; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Simulated camera silhouette & pulse ring
      const cx = width / 2;
      const cy = height / 2 - 10;
      const pulse = 56 + Math.sin(frame * 0.08) * 6;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(34, 197, 94, 0.45)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fillStyle = "#312e81";
      ctx.fill();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      const initials = selectedEmployee
        ? selectedEmployee.name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "LV";
      ctx.fillText(initials, cx, cy + 8);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "600 16px sans-serif";
      ctx.fillText(
        selectedEmployee ? `${selectedEmployee.name} — Simulated Feed` : "Simulated Live Feed",
        cx,
        cy + 85
      );

      ctx.fillStyle = "#94a3b8";
      ctx.font = "13px monospace";
      ctx.fillText(
        `CODE: ${activeCode || "N/A"}  •  ${new Date().toLocaleTimeString()}`,
        cx,
        cy + 110
      );
    };

    drawFrame();
    demoTimerRef.current = setInterval(drawFrame, 100);
    return () => {
      if (demoTimerRef.current) {
        clearInterval(demoTimerRef.current);
        demoTimerRef.current = null;
      }
    };
  }, [streamMode, isPaused, selectedEmployee, activeCode]);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamMode("idle");
    setIsPaused(false);
    setCameraLabel("");
    setElapsedSeconds(0);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (demoTimerRef.current) {
        clearInterval(demoTimerRef.current);
      }
    };
  }, []);

  const handleAddCode = (e) => {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();
    if (!normalized || normalized.length < 3) {
      setCodeError("Please enter a valid code (at least 3 characters).");
      return;
    }
    setCodeError("");
    setActiveCode(normalized);
    const nextParams = { code: normalized, source: shareSource };
    if (selectedEmpId) nextParams.employee = selectedEmpId;
    setSearchParams(nextParams);

    setSharedSessions((prev) => {
      const exists = prev.some((s) => s.code === normalized);
      if (exists) return prev;
      return [
        {
          code: normalized,
          source: shareSource,
          employeeId: selectedEmpId || "GUEST",
          employeeName: selectedEmployee ? selectedEmployee.name : "Shared Session",
          createdAt: new Date().toLocaleTimeString(),
        },
        ...prev,
      ];
    });
  };

  const handleResetCode = () => {
    stopCameraStream();
    setActiveCode("");
    setCodeInput("");
    setSnapshotUrl("");
    setStreamError("");
    setSearchParams({});
  };

  const handleStartWebcam = async () => {
    setStreamError("");
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStreamError(
        "Browser camera API is unavailable here. Started simulated preview feed instead."
      );
      setCameraLabel("Simulated Webcam Preview");
      setStreamMode("demo-webcam");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      const videoTrack = stream.getVideoTracks()[0];
      setCameraLabel(videoTrack?.label || "Default Webcam");
      setShareSource("webcam");
      setStreamMode("webcam");
      setIsPaused(false);
      setElapsedSeconds(0);
    } catch (err) {
      setStreamError(
        `Camera access unavailable (${err.message || "permission denied"}). You can still test with Simulated Feed.`
      );
    }
  };

  const handleStartScreenShare = async () => {
    setStreamError("");
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setStreamError(
        "Screen capture API is unavailable here. Started simulated screen-share preview instead."
      );
      setCameraLabel("Simulated Screen Share");
      setShareSource("screen");
      setStreamMode("demo-screen");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" },
        audio: false,
      });
      mediaStreamRef.current = stream;
      const screenTrack = stream.getVideoTracks()[0];
      if (screenTrack) {
        const settings = screenTrack.getSettings ? screenTrack.getSettings() : {};
        const surface = settings.displaySurface ? `${settings.displaySurface} • ` : "";
        const dims =
          settings.width && settings.height ? `${settings.width}x${settings.height}` : "Live Screen";
        setCameraLabel(`Screen Share (${surface}${dims})`);
        screenTrack.onended = () => {
          stopCameraStream();
        };
      } else {
        setCameraLabel("Live Screen Share");
      }
      setShareSource("screen");
      setStreamMode("screen");
      setIsPaused(false);
      setElapsedSeconds(0);
    } catch (err) {
      setStreamError(
        `Screen share cancelled or unavailable (${err.message || "permission denied"}). You can still test with Simulated Screen Feed.`
      );
    }
  };

  const handleStartDemoFeed = (source = shareSource) => {
    setStreamError("");
    stopCameraStream();
    const isScreen = source === "screen";
    setShareSource(source);
    setCameraLabel(isScreen ? "Simulated Screen Feed" : "Simulated Webcam Feed");
    setStreamMode(isScreen ? "demo-screen" : "demo-webcam");
    setIsPaused(false);
    setElapsedSeconds(0);
  };

  const handleTogglePause = () => {
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !nextPaused;
      });
    }
  };

  const handleCaptureSnapshot = () => {
    if ((streamMode === "webcam" || streamMode === "screen") && videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 360;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setSnapshotUrl(canvas.toDataURL("image/png"));
      }
    } else if (
      (streamMode === "demo-webcam" || streamMode === "demo-screen") &&
      demoCanvasRef.current
    ) {
      setSnapshotUrl(demoCanvasRef.current.toDataURL("image/png"));
    }
  };

  const handleCopy = async (text, type) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedType(type);
      setTimeout(() => setCopiedType(""), 2000);
    } catch {
      setCopiedType(type);
      setTimeout(() => setCopiedType(""), 2000);
    }
  };

  const handleFullscreen = () => {
    const el = viewerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const shareUrl = activeCode
    ? `${window.location.origin}/admin/live-webcam?code=${encodeURIComponent(activeCode)}&source=${encodeURIComponent(shareSource)}${
        selectedEmpId ? `&employee=${encodeURIComponent(selectedEmpId)}` : ""
      }`
    : "";

  const isScreenStream = streamMode === "screen" || streamMode === "demo-screen";
  const isLiveVideoStream = streamMode === "webcam" || streamMode === "screen";
  const isDemoStream = streamMode === "demo-webcam" || streamMode === "demo-screen";

  const onlineEmployees = employees.filter((e) => e.status === "online");

  return (
    <DashboardLayout>
      {/* ===== TOP BAR ===== */}
      <div style={styles.topBar}>
        <div>
          <h2 style={{ margin: 0 }}>Live Webcam & Screen Viewing Interface</h2>
          <p style={styles.subtitle}>
            Add a session code to unlock live webcam or screen-sharing viewing.
          </p>
        </div>

        <div style={styles.viewToggleGroup}>
          <button
            style={viewMode === "single" ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setViewMode("single")}
          >
            Single View
          </button>
          <button
            style={viewMode === "grid" ? styles.toggleActive : styles.toggleBtn}
            onClick={() => setViewMode("grid")}
          >
            Grid View ({onlineEmployees.length})
          </button>
        </div>
      </div>

      {/* ===== MAIN WORKSPACE ===== */}
      <div style={styles.mainGrid}>
        {/* ===== LEFT: ADD CODE -> SHARE FLOW ===== */}
        <div style={styles.card}>
          <div style={styles.stepHeader}>
            <span style={activeCode ? styles.stepDone : styles.stepActive}>
              1. Add Code
            </span>
            <span style={{ color: "#94a3b8" }}>→</span>
            <span style={activeCode ? styles.stepActive : styles.stepMuted}>
              2. Share Flow
            </span>
          </div>

          {!activeCode ? (
            <form onSubmit={handleAddCode} style={styles.form}>
              <label style={styles.label}>Share Mode</label>
              <div style={styles.sourceTabs}>
                <button
                  type="button"
                  style={shareSource === "webcam" ? styles.sourceTabActive : styles.sourceTab}
                  onClick={() => setShareSource("webcam")}
                >
                  Webcam
                </button>
                <button
                  type="button"
                  style={shareSource === "screen" ? styles.sourceTabActive : styles.sourceTab}
                  onClick={() => setShareSource("screen")}
                >
                  Screen Share
                </button>
              </div>

              <label style={styles.label}>Select Employee</label>
              <select
                style={styles.input}
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.id}) — {emp.status.toUpperCase()}
                  </option>
                ))}
              </select>

              <label style={styles.label}>
                {shareSource === "screen" ? "Screen Share Code" : "Webcam Share Code"}
              </label>
              <div style={styles.codeRow}>
                <input
                  style={{ ...styles.input, flex: 1, textTransform: "uppercase" }}
                  placeholder={shareSource === "screen" ? "e.g. SCR-4829" : "e.g. CAM-4829"}
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (codeError) setCodeError("");
                  }}
                />
                <button
                  type="button"
                  style={styles.secondaryBtn}
                  onClick={() => {
                    setCodeInput(generateShareCode(shareSource));
                    setCodeError("");
                  }}
                >
                  Generate
                </button>
              </div>

              {codeError && <p style={styles.errorText}>{codeError}</p>}

              <button type="submit" style={styles.primaryBtn}>
                Add Code & Continue to Share →
              </button>
            </form>
          ) : (
            <div style={styles.shareFlowBox}>
              {/* Active Code Summary */}
              <div style={styles.activeCodeCard}>
                <div>
                  <div style={styles.smallMeta}>
                    ACTIVE SHARE CODE • {shareSource === "screen" ? "SCREEN" : "WEBCAM"}
                  </div>
                  <div style={styles.codeBadgeText}>{activeCode}</div>
                  {selectedEmployee && (
                    <div style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
                      {selectedEmployee.name} • {selectedEmployee.role}
                    </div>
                  )}
                </div>
                <button style={styles.linkBtn} onClick={handleResetCode}>
                  Change Code
                </button>
              </div>

              {/* Share Source Switch */}
              <div style={styles.sectionBlock}>
                <div style={styles.smallMeta}>SHARE SOURCE</div>
                <div style={styles.sourceTabs}>
                  <button
                    type="button"
                    style={shareSource === "webcam" ? styles.sourceTabActive : styles.sourceTab}
                    onClick={() => {
                      if (streamMode !== "idle") stopCameraStream();
                      setShareSource("webcam");
                    }}
                  >
                    Webcam
                  </button>
                  <button
                    type="button"
                    style={shareSource === "screen" ? styles.sourceTabActive : styles.sourceTab}
                    onClick={() => {
                      if (streamMode !== "idle") stopCameraStream();
                      setShareSource("screen");
                    }}
                  >
                    Screen Share
                  </button>
                </div>
              </div>

              {/* Share Stream Controls */}
              <div style={styles.sectionBlock}>
                <div style={styles.smallMeta}>STREAM CONTROLS</div>
                <div style={styles.btnStack}>
                  {streamMode === "idle" ? (
                    shareSource === "screen" ? (
                      <>
                        <button style={styles.startBtn} onClick={handleStartScreenShare}>
                          Start Screen Share
                        </button>
                        <button
                          style={styles.secondaryBtn}
                          onClick={() => handleStartDemoFeed("screen")}
                        >
                          Start Simulated Screen Feed
                        </button>
                      </>
                    ) : (
                      <>
                        <button style={styles.startBtn} onClick={handleStartWebcam}>
                          Start Live Webcam Share
                        </button>
                        <button
                          style={styles.secondaryBtn}
                          onClick={() => handleStartDemoFeed("webcam")}
                        >
                          Start Simulated Webcam Feed
                        </button>
                      </>
                    )
                  ) : (
                    <div style={styles.btnRow}>
                      <button
                        style={styles.secondaryBtn}
                        onClick={handleTogglePause}
                      >
                        {isPaused ? "Resume Feed" : "Pause Feed"}
                      </button>
                      <button
                        style={styles.secondaryBtn}
                        onClick={handleCaptureSnapshot}
                      >
                        Snapshot
                      </button>
                      <button style={styles.stopBtn} onClick={stopCameraStream}>
                        Stop Share
                      </button>
                    </div>
                  )}
                </div>
                {streamError && <p style={styles.warningText}>{streamError}</p>}
              </div>

              {/* Share Link & Code Copy */}
              <div style={styles.sectionBlock}>
                <div style={styles.smallMeta}>SHARE VIEWING ACCESS</div>
                <div style={styles.shareLinkBox}>{shareUrl}</div>
                <div style={styles.btnRow}>
                  <button
                    style={styles.primaryBtnSmall}
                    onClick={() => handleCopy(activeCode, "code")}
                  >
                    {copiedType === "code" ? "Copied Code!" : "Copy Code"}
                  </button>
                  <button
                    style={styles.secondaryBtn}
                    onClick={() => handleCopy(shareUrl, "link")}
                  >
                    {copiedType === "link" ? "Copied Link!" : "Copy Share Link"}
                  </button>
                </div>
              </div>

              {/* Snapshot Preview */}
              {snapshotUrl && (
                <div style={styles.sectionBlock}>
                  <div style={styles.snapshotHeader}>
                    <span style={styles.smallMeta}>LATEST SNAPSHOT</span>
                    <a
                      href={snapshotUrl}
                      download={`${shareSource}-${activeCode}.png`}
                      style={styles.linkBtn}
                    >
                      Download
                    </a>
                  </div>
                  <img
                    src={snapshotUrl}
                    alt="Captured stream frame"
                    style={styles.snapshotImg}
                  />
                </div>
              )}
            </div>
          )}

          {/* Recent Added Codes */}
          {sharedSessions.length > 0 && (
            <div style={styles.recentSessions}>
              <div style={styles.smallMeta}>RECENT CODES THIS SESSION</div>
              {sharedSessions.map((session) => (
                <div key={session.code} style={styles.sessionRow}>
                  <div>
                    <strong>{session.code}</strong>
                    <span style={{ color: "#64748b", fontSize: "12px", marginLeft: "8px" }}>
                      {session.employeeName} • {session.source === "screen" ? "Screen" : "Webcam"}
                    </span>
                  </div>
                  <button
                    style={styles.miniBtn}
                    onClick={() => {
                      setActiveCode(session.code);
                      setCodeInput(session.code);
                      setShareSource(session.source || "webcam");
                      if (session.employeeId && session.employeeId !== "GUEST") {
                        setSelectedEmpId(session.employeeId);
                      }
                    }}
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ===== RIGHT: LIVE VIEWER ===== */}
        <div style={styles.card}>
          {viewMode === "single" ? (
            <>
              <div style={styles.viewerHeader}>
                <div>
                  <h3 style={{ margin: 0 }}>
                    {selectedEmployee ? selectedEmployee.name : "Live Feed"}
                  </h3>
                  <span style={{ fontSize: "13px", color: "#64748b" }}>
                    {selectedEmployee
                      ? `${selectedEmployee.role} • ${selectedEmployee.currentTask}`
                      : "Select an employee or add a share code"}
                  </span>
                </div>
                <div style={styles.viewerHeaderActions}>
                  {streamMode !== "idle" && (
                    <span style={isPaused ? styles.badgeAmber : styles.badgeLive}>
                      {isPaused
                        ? "PAUSED"
                        : `${isScreenStream ? "LIVE SCREEN" : "LIVE CAM"} • ${formatDuration(elapsedSeconds)}`}
                    </span>
                  )}
                  <button style={styles.secondaryBtn} onClick={handleFullscreen}>
                    Fullscreen
                  </button>
                </div>
              </div>

              <div ref={viewerContainerRef} style={styles.videoStage}>
                {isLiveVideoStream && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      ...styles.videoEl,
                      objectFit: isScreenStream ? "contain" : "cover",
                    }}
                  />
                )}

                {isDemoStream && (
                  <canvas
                    ref={demoCanvasRef}
                    width={800}
                    height={450}
                    style={{
                      ...styles.videoEl,
                      objectFit: isScreenStream ? "contain" : "cover",
                    }}
                  />
                )}

                {streamMode === "idle" && (
                  <div style={styles.placeholderBox}>
                    <div style={styles.camIcon}>
                      {shareSource === "screen" ? "SCR" : "CAM"}
                    </div>
                    <h4 style={{ margin: "10px 0 6px", color: "#f8fafc" }}>
                      {activeCode
                        ? `Code ${activeCode} Ready (${shareSource === "screen" ? "Screen Share" : "Webcam"})`
                        : "Waiting for Share Code"}
                    </h4>
                    <p style={styles.placeholderSub}>
                      {activeCode
                        ? shareSource === "screen"
                          ? "Click “Start Screen Share” or “Start Simulated Screen Feed” on the left to begin viewing."
                          : "Click “Start Live Webcam Share” or “Start Simulated Webcam Feed” on the left to begin viewing."
                        : "Add a share code in Step 1 to unlock the live webcam & screen-sharing flow."}
                    </p>
                  </div>
                )}

                {streamMode !== "idle" && (
                  <div style={styles.videoOverlayBar}>
                    <span>Code: {activeCode || "—"}</span>
                    <span>Source: {cameraLabel}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div style={styles.viewerHeader}>
                <h3 style={{ margin: 0 }}>
                  Active Employee Cameras ({onlineEmployees.length})
                </h3>
                <span style={{ fontSize: "13px", color: "#64748b" }}>
                  Click any card to focus in Single View
                </span>
              </div>

              <div style={styles.gridFeeds}>
                {onlineEmployees.map((emp) => {
                  const isCurrent = emp.id === selectedEmpId && streamMode !== "idle";
                  return (
                    <div
                      key={emp.id}
                      style={{
                        ...styles.feedTile,
                        outline:
                          emp.id === selectedEmpId ? "2px solid #6366f1" : "none",
                      }}
                      onClick={() => {
                        setSelectedEmpId(emp.id);
                        setViewMode("single");
                      }}
                    >
                      <div style={styles.feedTileTop}>
                        <span
                          style={isCurrent ? styles.badgeLive : styles.badgeStandby}
                        >
                          {isCurrent ? "SHARING" : "STANDBY"}
                        </span>
                        <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                          {emp.id}
                        </span>
                      </div>
                      <div style={styles.feedTileCenter}>
                        <div style={styles.avatarCircle}>
                          {emp.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <strong style={{ color: "#f8fafc", marginTop: "8px" }}>
                          {emp.name}
                        </strong>
                        <span style={{ fontSize: "12px", color: "#cbd5e1" }}>
                          {emp.currentTask}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Employee Channel Selector */}
          <div style={styles.channelBar}>
            <div style={styles.smallMeta}>QUICK SWITCH EMPLOYEE</div>
            <div style={styles.channelList}>
              {employees.map((emp) => {
                const isSelected = emp.id === selectedEmpId;
                return (
                  <button
                    key={emp.id}
                    style={isSelected ? styles.channelActive : styles.channelBtn}
                    onClick={() => setSelectedEmpId(emp.id)}
                  >
                    <span
                      style={{
                        ...styles.statusDot,
                        background: emp.status === "online" ? "#22c55e" : "#94a3b8",
                      }}
                    />
                    {emp.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

const styles = {
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "22px",
  },
  subtitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "14px",
  },
  viewToggleGroup: {
    display: "flex",
    gap: "8px",
  },
  toggleBtn: {
    background: "#fff",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  toggleActive: {
    background: "#6366f1",
    color: "#fff",
    border: "1px solid #6366f1",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(300px, 380px) 1fr",
    gap: "20px",
    alignItems: "start",
  },
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  stepHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    paddingBottom: "14px",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: "16px",
    fontSize: "13px",
    fontWeight: "700",
  },
  stepActive: {
    background: "#eef2ff",
    color: "#4f46e5",
    padding: "5px 10px",
    borderRadius: "999px",
  },
  stepDone: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 10px",
    borderRadius: "999px",
  },
  stepMuted: {
    color: "#94a3b8",
    padding: "5px 10px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#334155",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    outline: "none",
  },
  codeRow: {
    display: "flex",
    gap: "8px",
  },
  sourceTabs: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
  },
  sourceTab: {
    background: "#f8fafc",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "9px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  sourceTabActive: {
    background: "#eef2ff",
    color: "#4338ca",
    border: "1px solid #6366f1",
    padding: "9px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
  },
  primaryBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "11px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    marginTop: "4px",
  },
  primaryBtnSmall: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  secondaryBtn: {
    background: "#f1f5f9",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  startBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "11px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "14px",
  },
  stopBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  linkBtn: {
    background: "transparent",
    border: "none",
    color: "#4f46e5",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "13px",
    textDecoration: "none",
  },
  shareFlowBox: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  activeCodeCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "10px",
  },
  smallMeta: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.04em",
    marginBottom: "6px",
  },
  codeBadgeText: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#1e293b",
    letterSpacing: "0.06em",
  },
  sectionBlock: {
    borderTop: "1px solid #f1f5f9",
    paddingTop: "12px",
  },
  btnStack: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  btnRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  shareLinkBox: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "9px 10px",
    fontSize: "12px",
    color: "#334155",
    wordBreak: "break-all",
    marginBottom: "10px",
  },
  errorText: {
    margin: 0,
    color: "#dc2626",
    fontSize: "13px",
  },
  warningText: {
    margin: "8px 0 0",
    color: "#b45309",
    fontSize: "12px",
  },
  snapshotHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  snapshotImg: {
    width: "100%",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
  },
  recentSessions: {
    marginTop: "18px",
    paddingTop: "14px",
    borderTop: "1px solid #e2e8f0",
  },
  sessionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "13px",
  },
  miniBtn: {
    background: "#eef2ff",
    color: "#4f46e5",
    border: "none",
    padding: "4px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "12px",
  },
  viewerHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "14px",
  },
  viewerHeaderActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  badgeLive: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeAmber: {
    background: "#fef3c7",
    color: "#b45309",
    padding: "5px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeStandby: {
    background: "rgba(148,163,184,0.22)",
    color: "#e2e8f0",
    padding: "3px 8px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
  },
  videoStage: {
    position: "relative",
    background: "#0f172a",
    borderRadius: "12px",
    overflow: "hidden",
    minHeight: "420px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  videoEl: {
    width: "100%",
    maxHeight: "480px",
    objectFit: "cover",
    display: "block",
  },
  placeholderBox: {
    textAlign: "center",
    padding: "36px 24px",
    maxWidth: "420px",
  },
  camIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "64px",
    height: "64px",
    borderRadius: "16px",
    background: "rgba(99, 102, 241, 0.2)",
    border: "1px solid rgba(129, 140, 248, 0.4)",
    color: "#a5b4fc",
    fontWeight: "800",
    fontSize: "16px",
    letterSpacing: "0.08em",
  },
  placeholderSub: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  videoOverlayBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "10px 14px",
    background: "linear-gradient(transparent, rgba(15,23,42,0.85))",
    color: "#e2e8f0",
    fontSize: "12px",
    display: "flex",
    justifyContent: "space-between",
  },
  gridFeeds: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  feedTile: {
    background: "#0f172a",
    borderRadius: "10px",
    padding: "14px",
    minHeight: "170px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    cursor: "pointer",
  },
  feedTileTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  feedTileCenter: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    padding: "14px 4px",
  },
  avatarCircle: {
    width: "46px",
    height: "46px",
    borderRadius: "50%",
    background: "#4f46e5",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "15px",
  },
  channelBar: {
    marginTop: "18px",
    paddingTop: "14px",
    borderTop: "1px solid #e2e8f0",
  },
  channelList: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  channelBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "#f8fafc",
    color: "#334155",
    border: "1px solid #e2e8f0",
    padding: "6px 12px",
    borderRadius: "999px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
  },
  channelActive: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "#eef2ff",
    color: "#4338ca",
    border: "1px solid #6366f1",
    padding: "6px 12px",
    borderRadius: "999px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
};

export default LiveWebcam;
