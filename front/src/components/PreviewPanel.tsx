"use client";

import { useState, useEffect } from "react";

interface PreviewPanelProps {
  fileContents: { [key: string]: string };
  onExecuteReady?: (executeFunction: () => void) => void;
}

interface ConsoleLog {
  type: "log" | "error" | "warn" | "info";
  message: string;
  timestamp: string;
}

const PreviewPanel = ({ fileContents, onExecuteReady }: PreviewPanelProps) => {
  const [activeTab, setActiveTab] = useState<"preview" | "console">("preview");
  const [isExecuted, setIsExecuted] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [executeKey, setExecuteKey] = useState(0);

  const handleExecute = () => {
    // 1. 콘솔 로그 초기화
    setConsoleLogs([]);

    // 2. 새로운 HTML 생성 (코드 재조합)
    const generatedHtml = generatePreview();
    setPreviewHtml(generatedHtml);

    // 3. 실행 상태를 true로 설정
    setIsExecuted(true);

    // 4. executeKey 증가로 iframe 강제 재렌더링
    setExecuteKey((prev) => prev + 1);
  };

  // Expose handleExecute to parent
  useEffect(() => {
    if (onExecuteReady) {
      onExecuteReady(handleExecute);
    }
  }, [handleExecute, onExecuteReady]);

  const generatePreview = () => {
    const html = fileContents["index.html"] || "";
    const css = fileContents["styles.css"] || "";
    const js = fileContents["script.js"] || "";

    // 콘솔 로그를 캡처하는 스크립트 추가
    const consoleScript = `
      <script>
        // 부모 창으로 메시지 전송 함수
        function sendToParent(type, message) {
          try {
            window.parent.postMessage({
              type: 'console',
              level: type,
              message: message
            }, '*');
          } catch (e) {
            // Cross-origin 에러 무시
          }
        }

        // 콘솔 함수들을 오버라이드
        const originalConsole = {
          log: console.log,
          error: console.error,
          warn: console.warn,
          info: console.info
        };

        console.log = function(...args) {
          originalConsole.log.apply(console, args);
          sendToParent('log', args.join(' '));
        };

        console.error = function(...args) {
          originalConsole.error.apply(console, args);
          sendToParent('error', args.join(' '));
        };

        console.warn = function(...args) {
          originalConsole.warn.apply(console, args);
          sendToParent('warn', args.join(' '));
        };

        console.info = function(...args) {
          originalConsole.info.apply(console, args);
          sendToParent('info', args.join(' '));
        };

        // alert 오버라이드
        window.alert = function(message) {
          sendToParent('log', 'Alert: ' + message);
          // 실제 alert도 표시
          return originalConsole.log('Alert:', message);
        };
      </script>
    `;

    // CSS를 HTML에 인라인으로 삽입
    const styledHtml = html.replace(
      '<link rel="stylesheet" href="styles.css">',
      `<style>${css}</style>`
    );

    // Head에 콘솔 스크립트 삽입
    const htmlWithConsole = styledHtml.replace(
      "</head>",
      `${consoleScript}</head>`
    );

    // JS를 HTML에 인라인으로 삽입
    const finalHtml = htmlWithConsole.replace(
      '<script src="script.js"></script>',
      `<script>${js}</script>`
    );

    return finalHtml;
  };

  // iframe에서 오는 메시지 리스너
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      console.log("Received message:", event.data); // 디버깅용
      if (event.data && event.data.type === "console") {
        const log: ConsoleLog = {
          type: event.data.level,
          message: event.data.message,
          timestamp: new Date().toLocaleTimeString(),
        };
        setConsoleLogs((prev) => [...prev, log]);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="h-full bg-slate-50 flex flex-col">
      {/* Tab Headers */}
      <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 flex-shrink-0">
        <div className="flex items-center px-4 py-2">
          <div className="flex w-full">
            <button
              onClick={() => setActiveTab("preview")}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer border-b-2 ${
                activeTab === "preview"
                  ? "text-white border-blue-400"
                  : "text-slate-400 hover:text-slate-200 border-transparent"
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <span>미리보기</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab("console")}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer border-b-2 relative ${
                activeTab === "console"
                  ? "text-white border-emerald-400"
                  : "text-slate-400 hover:text-slate-200 border-transparent"
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>콘솔</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Hidden iframe for always running code */}
      {isExecuted && previewHtml && (
        <iframe
          key={executeKey}
          srcDoc={previewHtml}
          className="hidden"
          sandbox="allow-scripts allow-same-origin allow-modals allow-popups"
          title="Code Preview Hidden"
        />
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col min-h-0">
        {activeTab === "preview" ? (
          <div className="flex-1 bg-white h-full flex flex-col">
            {/* Browser-like header */}
            <div className="bg-slate-100 border-b border-slate-200 p-3">
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                </div>
              </div>
              <div className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-600 font-mono">
                localhost:3000
              </div>
            </div>

            {/* Preview content */}
            <div className="flex-1 overflow-auto h-full">
              {isExecuted && previewHtml ? (
                <iframe
                  srcDoc={previewHtml}
                  className="w-full h-full border-none min-h-full"
                  sandbox="allow-scripts allow-same-origin allow-modals allow-popups"
                  title="Code Preview"
                />
              ) : (
                <div className="flex-1 p-8 h-full flex items-center justify-center">
                  <div className="text-center space-y-6">
                    <div className="inline-block p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-lg border border-slate-200">
                      <div className="w-8 h-8 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-bold text-white">W</span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-700 mb-2">
                        코드 실행 대기 중
                      </h3>
                      <p className="text-sm text-slate-500 mb-4">
                        실행하기 버튼을 클릭하여 코드를 미리보기하세요.
                      </p>
                      <div className="flex items-center justify-center space-x-2 text-xs text-slate-400">
                        <span>HTML</span>
                        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                        <span>CSS</span>
                        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                        <span>JavaScript</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-slate-950 text-slate-200 font-mono text-sm flex flex-col min-h-0">
            {/* Console header */}
            <div className="bg-slate-900 border-b border-slate-800 p-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-slate-400">
                  개발 서버 실행 중
                </span>
              </div>
              <button className="text-slate-400 hover:text-slate-200 p-1 rounded cursor-pointer">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>

            {/* Console content */}
            <div
              key={`console-${executeKey}`}
              className="flex-1 overflow-y-auto custom-scrollbar"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "#475569 #1e293b",
              }}
            >
              <div className="p-4 space-y-2">
                {!isExecuted || consoleLogs.length === 0 ? (
                  <div className="text-center text-slate-400 py-8">
                    <div className="mb-2">
                      {!isExecuted
                        ? "코드가 실행되지 않았습니다"
                        : "콘솔 로그가 없습니다"}
                    </div>
                    <div className="text-xs">
                      {!isExecuted
                        ? "실행하기 버튼을 눌러 코드를 실행하세요"
                        : "JavaScript에서 console.log() 등을 사용하면 여기에 표시됩니다"}
                    </div>
                  </div>
                ) : (
                  consoleLogs.map((log, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <span
                        className={`text-xs mt-0.5 ${
                          log.type === "error"
                            ? "text-red-400"
                            : log.type === "warn"
                            ? "text-yellow-400"
                            : log.type === "info"
                            ? "text-blue-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {log.type === "error"
                          ? "✗"
                          : log.type === "warn"
                          ? "⚠"
                          : log.type === "info"
                          ? "ℹ"
                          : "✓"}
                      </span>
                      <div className="flex-1">
                        <div
                          className={`${
                            log.type === "error"
                              ? "text-red-400"
                              : log.type === "warn"
                              ? "text-yellow-400"
                              : log.type === "info"
                              ? "text-blue-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {log.message}
                        </div>
                        <div className="text-slate-400 text-xs">
                          {log.timestamp}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;
