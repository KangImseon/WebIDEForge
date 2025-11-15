'use client';

import { useState } from 'react';

interface FileExplorerProps {
  selectedFile: string;
  setSelectedFile: (file: string) => void;
}

interface FileNode {
  type: 'file';
  icon: React.ReactNode;
  color: string;
}

interface FolderNode {
  type: 'folder';
  children: { [key: string]: FileNode };
}

const FileExplorer = ({ selectedFile, setSelectedFile }: FileExplorerProps) => {
  const [expandedFolders, setExpandedFolders] = useState(['my-web-project']);

  const fileTree: { [key: string]: FolderNode } = {
    'my-web-project': {
      type: 'folder',
      children: {
        'index.html': {
          type: 'file',
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.56L8.45 16.11l-.26-1.43H12v-1.48H6.69l.56 3.08L12 18.43v-0.87zM12 10.35H8.61l-.25-1.42H12V7.42H6.11l.79 4.35H12V10.35z"/>
              <path d="M22 0H2v24h20V0zM20 22H4V2h16V22z"/>
              <path d="M16.54 16.11L12 17.56v0.87l4.95-1.15l0.56-3.08H12v1.48h3.81L16.54 16.11z"/>
              <path d="M17.89 7.42H12v1.51h4.14l-0.25 1.42H12v1.48h5.21L17.89 7.42z"/>
            </svg>
          ),
          color: 'text-orange-500'
        },
        'styles.css': {
          type: 'file',
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 3l-.65 3.34h13.59L17.5 8.5H3.92l-.66 3.33h13.59l-.76 3.81L12 16.85l-4.09-1.21l.23-1.14H5.24l-.47 2.38L12 18.15l7.23-1.27L20.5 3H5z"/>
              <path d="M2 0h20v24H2V0zm18 22V2H4v20H20z"/>
            </svg>
          ),
          color: 'text-blue-500'
        },
        'script.js': {
          type: 'file',
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M0 0h24v24H0V0z" fill="none"/>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22L12 18.77L5.82 22L7 14.14L2 9.27l6.91-1.01L12 2z"/>
              <path d="M16.5 12c0 1.38-1.12 2.5-2.5 2.5s-2.5-1.12-2.5-2.5S12.62 9.5 14 9.5s2.5 1.12 2.5 2.5z"/>
              <circle cx="16" cy="8" r="1"/>
              <path d="M7.93 11.85L7 16h2l.85-3.44c.31-.31.62-.56.97-.72l-.89-3.59c-.35.16-.66.41-.93.72L8.15 8H6.15l.85 3.44c.31.31.62.56.93.72z"/>
            </svg>
          ),
          color: 'text-yellow-500'
        },
      }
    }
  };

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  return (
    <div className="h-full bg-slate-900/90 backdrop-blur-sm text-slate-200 border-r border-slate-700/50">
      <div className="px-4 py-2 border-b border-slate-700/50 bg-slate-800/50">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-slate-300 flex items-center space-x-2">
            <svg className="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
            </svg>
            <span>탐색기</span>
          </h2>
          <button className="text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 p-1.5 rounded-lg transition-all duration-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-2">
        {Object.entries(fileTree).map(([name, node]) => (
          <div key={name} className="mb-1">
            <div
              className="flex items-center space-x-3 py-2 px-3 rounded-lg cursor-pointer hover:bg-slate-800/60 transition-all duration-200 group"
              onClick={() => node.type === 'folder' && toggleFolder(name)}
            >
              <div className="flex items-center justify-center w-5 h-5">
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    expandedFolders.includes(name) ? 'rotate-90 text-blue-400' : 'text-slate-500'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>

              <div className="flex items-center space-x-2 flex-1">
                <svg
                  className={`w-5 h-5 ${
                    expandedFolders.includes(name)
                      ? 'text-blue-400'
                      : 'text-amber-400'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
                <span className="text-sm font-medium text-slate-300 group-hover:text-slate-100 transition-colors">
                  {name}
                </span>
              </div>
            </div>

            {node.type === 'folder' && expandedFolders.includes(name) && (
              <div className="ml-8 mt-1 space-y-0.5">
                {Object.entries(node.children).map(([fileName, fileNode]) => (
                  <div
                    key={fileName}
                    className={`flex items-center space-x-3 py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 group ${
                      selectedFile === fileName
                        ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-l-2 border-blue-400 text-blue-100'
                        : 'hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
                    }`}
                    onClick={() => setSelectedFile(fileName)}
                  >
                    <div className="flex items-center space-x-2 flex-1">
                      <span className={`text-lg ${fileNode.color}`}>
                        {fileNode.icon}
                      </span>
                      <span className={`text-sm font-medium transition-colors ${
                        selectedFile === fileName
                          ? 'text-blue-100'
                          : 'group-hover:text-slate-200'
                      }`}>
                        {fileName}
                      </span>
                    </div>

                    {selectedFile === fileName && (
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileExplorer;