"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

type SignaturePadProps = {
  inputName: string;
};

export function SignaturePad({ inputName }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [, setDrawing] = useState(false);
  const [dataUrl, setDataUrl] = useState("");

  function setDrawingState(value: boolean) {
    drawingRef.current = value;
    setDrawing(value);
  }

  function beginDraw(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    beginAt(canvas, event.clientX, event.clientY);
    setDrawingState(true);
  }

  function draw(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    if (drawAt(canvas, event.clientX, event.clientY)) {
      setDataUrl(canvas.toDataURL("image/png"));
    }
  }

  function endDraw(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    canvas.releasePointerCapture(event.pointerId);
    if (finishAt(canvas)) {
      setDataUrl(canvas.toDataURL("image/png"));
    }
    setDrawingState(false);
  }

  function beginMouseDraw(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || drawingRef.current) {
      return;
    }
    beginAt(canvas, event.clientX, event.clientY);
    setDrawingState(true);
  }

  function mouseDraw(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    if (drawAt(canvas, event.clientX, event.clientY)) {
      setDataUrl(canvas.toDataURL("image/png"));
    }
  }

  function endMouseDraw() {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    if (finishAt(canvas)) {
      setDataUrl(canvas.toDataURL("image/png"));
    }
    setDrawingState(false);
  }

  function clear() {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    getCanvasContext(canvas).clearRect(0, 0, canvas.width, canvas.height);
    canvas.dataset.drawing = "false";
    setDataUrl("");
    setDrawingState(false);
  }

  return (
    <div className="grid gap-2">
      <input type="hidden" name={inputName} value={dataUrl} />
      <canvas
        ref={canvasRef}
        width={640}
        height={220}
        aria-label="کادر امضای الکترونیکی"
        className="h-40 w-full touch-none rounded-md border border-border-strong bg-white"
        onPointerDown={beginDraw}
        onPointerMove={draw}
        onPointerUp={endDraw}
        onPointerCancel={endDraw}
        onMouseDown={beginMouseDraw}
        onMouseMove={mouseDraw}
        onMouseUp={endMouseDraw}
        onMouseLeave={endMouseDraw}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-text-muted">امضا به عنوان تصویر PNG همراه با زمان و کاربر ثبت می‌شود.</p>
        <Button type="button" variant="ghost" size="sm" onClick={clear}>
          پاک کردن
        </Button>
      </div>
    </div>
  );
}

function beginAt(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const context = getCanvasContext(canvas);
  const point = canvasPoint(canvas, clientX, clientY);
  context.beginPath();
  context.moveTo(point.x, point.y);
  canvas.dataset.drawing = "true";
}

function drawAt(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  if (canvas.dataset.drawing !== "true") {
    return false;
  }
  const context = getCanvasContext(canvas);
  const point = canvasPoint(canvas, clientX, clientY);
  context.lineTo(point.x, point.y);
  context.stroke();
  return true;
}

function finishAt(canvas: HTMLCanvasElement) {
  if (canvas.dataset.drawing !== "true") {
    return false;
  }
  canvas.dataset.drawing = "false";
  return true;
}

function getCanvasContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas context unavailable");
  }
  context.lineWidth = 3;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#1f2937";
  return context;
}

function canvasPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * canvas.width,
    y: ((clientY - rect.top) / rect.height) * canvas.height,
  };
}
