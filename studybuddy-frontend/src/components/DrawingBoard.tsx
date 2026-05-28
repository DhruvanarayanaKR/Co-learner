import React, { useRef, useEffect, useState } from 'react';
import { RotateCcw, Download } from 'lucide-react';

interface DrawingBoardProps {
  onSave?: (imageData: string) => void;
}

const DrawingBoard: React.FC<DrawingBoardProps> = ({ onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [brushSize, setBrushSize] = useState(2);
  const [brushColor, setBrushColor] = useState('#60a5fa');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Set canvas size to full available space
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width - 40;
        canvas.height = 300;
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        setContext(ctx);
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!context) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      context.beginPath();
      context.moveTo(x, y);
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !context) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      context.strokeStyle = brushColor;
      context.lineWidth = brushSize;
      context.lineTo(x, y);
      context.stroke();
    }
  };

  const stopDrawing = () => {
    if (context) {
      context.closePath();
    }
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (context && canvasRef.current) {
      context.fillStyle = '#1a1a2e';
      context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'whiteboard-note.png';
      link.click();
    }
  };

  return (
    <div className="space-y-4">
      {/* Tools */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-400">Brush Size:</label>
          <input
            type="range"
            min="1"
            max="20"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-24"
          />
          <span className="text-xs text-gray-500">{brushSize}px</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-400">Color:</label>
          <input
            type="color"
            value={brushColor}
            onChange={(e) => setBrushColor(e.target.value)}
            className="w-10 h-8 rounded cursor-pointer"
          />
        </div>

        <button
          onClick={clearCanvas}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 rounded-lg transition-all"
        >
          <RotateCcw size={16} />
          Clear
        </button>

        <button
          onClick={downloadImage}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:bg-blue-500/30 rounded-lg transition-all"
        >
          <Download size={16} />
          Download
        </button>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        className="w-full border-2 border-orange-500/30 rounded-lg cursor-crosshair bg-dark-800"
      />
    </div>
  );
};

export default DrawingBoard;

