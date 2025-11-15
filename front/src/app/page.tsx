"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Header from "../components/Header";
import FileExplorer from "../components/FileExplorer";
import CodeEditor from "../components/CodeEditor";
import PreviewPanel from "../components/PreviewPanel";

export default function WebIDE() {
  const [selectedFile, setSelectedFile] = useState("index.html");
  const [previewWidth, setPreviewWidth] = useState(700);
  const [fileExplorerWidth, setFileExplorerWidth] = useState(288); // w-72 = 288px
  const [isResizing, setIsResizing] = useState(false);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const isResizingRef = useRef(false);
  const isResizingLeftRef = useRef(false);
  const executeRef = useRef<(() => void) | null>(null);

  const handleExecute = () => {
    if (executeRef.current) {
      executeRef.current();
    }
  };

  const handleExecuteReady = (executeFunction: () => void) => {
    executeRef.current = executeFunction;
  };

  const [fileContents, setFileContents] = useState<{ [key: string]: string }>({
    "index.html": `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>웹 IDE 테스트</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="container">
    <h1>Hello World!</h1>
    <p>웹 IDE에서 생성된 페이지입니다.</p>
  </div>
  <!-- 스크립트 로드 -->
  <script src="script.js"></script>
</body>
</html>`,
    "styles.css": `body {
  margin: 0;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #fff;
  color: #000;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
}

h1 {
  color: #000;
  font-size: 2.5em;
  margin-bottom: 20px;
}`,
    "script.js": `console.log('Hello from WebIDE!');

document.addEventListener('DOMContentLoaded', function() {
  console.log('페이지가 로드되었습니다.');

  const h1 = document.querySelector('h1');
  if (h1) {
    h1.addEventListener('click', function() {
      alert('Hello World!');
    });
  }
});`,
  });

  // 우측 리사이징 핸들러들
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    isResizingRef.current = true;
    e.preventDefault();
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizingRef.current) return;

      const containerWidth = window.innerWidth;
      const newWidth = containerWidth - e.clientX;
      const minWidth = 300;
      const maxWidth = containerWidth - fileExplorerWidth - 400; // 최소 에디터 너비 400px 확보

      setPreviewWidth(Math.max(minWidth, Math.min(maxWidth, newWidth)));
    },
    [fileExplorerWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    isResizingRef.current = false;
  }, []);

  // 좌측 리사이징 핸들러들
  const handleMouseDownLeft = useCallback((e: React.MouseEvent) => {
    setIsResizingLeft(true);
    isResizingLeftRef.current = true;
    e.preventDefault();
  }, []);

  const handleMouseMoveLeft = useCallback(
    (e: MouseEvent) => {
      if (!isResizingLeftRef.current) return;

      const containerWidth = window.innerWidth;
      const newWidth = e.clientX;
      const minWidth = 200;
      const maxWidth = containerWidth - previewWidth - 400; // 최소 에디터 너비 400px 확보

      setFileExplorerWidth(Math.max(minWidth, Math.min(maxWidth, newWidth)));
    },
    [previewWidth]
  );

  const handleMouseUpLeft = useCallback(() => {
    setIsResizingLeft(false);
    isResizingLeftRef.current = false;
  }, []);

  useEffect(() => {
    const onMouseMove = handleMouseMove;
    const onMouseUp = handleMouseUp;
    const onMouseMoveLeft = handleMouseMoveLeft;
    const onMouseUpLeft = handleMouseUpLeft;

    if (isResizing || isResizingLeft) {
      if (isResizing) {
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      }
      if (isResizingLeft) {
        document.addEventListener("mousemove", onMouseMoveLeft);
        document.addEventListener("mouseup", onMouseUpLeft);
      }
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      document.body.style.pointerEvents = "none"; // iframe 이벤트 차단
    } else {
      document.body.style.pointerEvents = "";
    }

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousemove", onMouseMoveLeft);
      document.removeEventListener("mouseup", onMouseUpLeft);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.style.pointerEvents = "";
    };
  }, [
    isResizing,
    isResizingLeft,
    handleMouseMove,
    handleMouseUp,
    handleMouseMoveLeft,
    handleMouseUpLeft,
  ]);

  return (
    <div className="h-screen flex flex-col bg-slate-950 relative">
      <Header onExecute={handleExecute} />

      <div className="flex flex-1 overflow-hidden">
        <div style={{ width: fileExplorerWidth }}>
          <FileExplorer
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
          />
        </div>

        {/* Left Resize Handle */}
        <div
          className={`w-1 bg-slate-700/50 hover:bg-blue-500/50 cursor-col-resize transition-colors z-10 ${
            isResizingLeft ? "bg-blue-500" : ""
          }`}
          onMouseDown={handleMouseDownLeft}
        >
          <div className="h-full w-full flex items-center justify-center">
            <div className="w-0.5 h-8 bg-slate-500/50 rounded-full"></div>
          </div>
        </div>

        <CodeEditor
          selectedFile={selectedFile}
          fileContents={fileContents}
          setFileContents={setFileContents}
          onExecute={handleExecute}
        />

        {/* Right Resize Handle */}
        <div
          className={`w-1 bg-slate-700/50 hover:bg-blue-500/50 cursor-col-resize transition-colors z-10 ${
            isResizing ? "bg-blue-500" : ""
          }`}
          onMouseDown={handleMouseDown}
        >
          <div className="h-full w-full flex items-center justify-center">
            <div className="w-0.5 h-8 bg-slate-500/50 rounded-full"></div>
          </div>
        </div>

        <div style={{ width: previewWidth }}>
          <PreviewPanel
            fileContents={fileContents}
            onExecuteReady={handleExecuteReady}
          />
        </div>
      </div>

      {/* Resize Overlay - iframe 이벤트 차단용 */}
      {(isResizing || isResizingLeft) && (
        <div className="absolute inset-0 z-50 cursor-col-resize" />
      )}
    </div>
  );
}
