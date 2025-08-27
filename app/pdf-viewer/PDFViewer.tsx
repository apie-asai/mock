import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type TextItem = {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName: string;
};

type PageData = {
  pageNum: number;
  canvas: HTMLCanvasElement;
  textContent: TextItem[];
  viewport: any;
};

type PDFViewerProps = {
  fileUrl: string;
};

export function PDFViewer({ fileUrl }: PDFViewerProps) {
  const [pages, setPages] = useState<PageData[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [loading, setLoading] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // コンテナサイズの監視
  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        setContainerWidth(width - 32); // padding分を引く
      }
    };

    updateContainerSize();
    window.addEventListener("resize", updateContainerSize);
    return () => window.removeEventListener("resize", updateContainerSize);
  }, []);

  useEffect(() => {
    if (!fileUrl || !isClient) return;

    const loadAndRenderPdf = async () => {
      setLoading(true);
      try {
        // Dynamic import to ensure pdf.js only loads in the browser
        const pdfjs = await import("pdfjs-dist");

        // Set worker source
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

        // PDFを取得
        const pdf = await pdfjs.getDocument(fileUrl).promise;

        // 全ページを読み込み（canvas + テキストコンテンツ）
        const allPageRender = Array.from(
          { length: pdf.numPages },
          async (_, i) => {
            const pageNum = i + 1;
            const page = await pdf.getPage(pageNum);

            // 基本viewportを取得（scale=1）
            const baseViewport = page.getViewport({ scale: 1 });

            // canvasを作成（基本サイズで）
            const canvas = document.createElement("canvas");
            canvas.width = baseViewport.width;
            canvas.height = baseViewport.height;

            // PDF.jsでレンダリング（基本サイズで）
            const renderContext = {
              canvasContext: canvas.getContext("2d")!,
              viewport: baseViewport,
              canvas: canvas,
            };
            await page.render(renderContext).promise;

            // テキストコンテンツを取得
            const textContent = await page.getTextContent();

            return {
              pageNum,
              canvas,
              textContent: textContent.items as TextItem[],
              viewport: baseViewport,
            };
          }
        );

        const renderedPages = await Promise.all(allPageRender);
        setPages(renderedPages);
      } catch (error) {
        console.error("PDFの読み込みに失敗しました", error);
      } finally {
        setLoading(false);
      }
    };

    loadAndRenderPdf();
  }, [fileUrl, isClient]);

  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  if (!isClient) {
    return (
      <div className="w-full h-64 bg-gray-100 flex items-center justify-center rounded-lg">
        <div className="text-gray-600">Loading PDF...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full h-64 bg-gray-100 flex items-center justify-center rounded-lg">
        <div className="text-gray-600">PDFを読み込んでいます...</div>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div className="w-full h-64 bg-gray-100 flex items-center justify-center rounded-lg">
        <div className="text-gray-600">PDFが見つかりません</div>
      </div>
    );
  }

  const currentPage = pages[currentPageIndex];

  // 画面幅に合わせたスケールを計算
  const calculateScale = () => {
    if (!containerWidth || !currentPage?.viewport) return 1;
    const maxWidth = containerWidth;
    const pageWidth = currentPage.viewport.width;
    return Math.min(maxWidth / pageWidth, 2); // 最大2倍まで
  };

  const scale = calculateScale();

  return (
    <div className="w-full h-full flex flex-col bg-white rounded-lg shadow-lg">
      {/* ナビゲーションヘッダー */}
      <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
        <button
          onClick={goToPrevPage}
          disabled={currentPageIndex === 0}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={20} />
          前へ
        </button>

        <div className="text-sm text-gray-600 font-medium">
          {currentPageIndex + 1} / {pages.length} ページ
        </div>

        <button
          onClick={goToNextPage}
          disabled={currentPageIndex === pages.length - 1}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          次へ
          <ChevronRight size={20} />
        </button>
      </div>

      {/* PDFページ表示エリア */}
      <div ref={containerRef} className="flex-1 overflow-auto p-4 bg-gray-100">
        <div className="w-full max-w-full mx-auto flex justify-center">
          <PDFPage
            canvas={currentPage.canvas}
            textContent={currentPage.textContent}
            viewport={currentPage.viewport}
            scale={scale}
          />
        </div>
      </div>
    </div>
  );
}

function PDFPage({
  canvas,
  textContent,
  viewport,
  scale,
}: {
  canvas: HTMLCanvasElement;
  textContent: TextItem[];
  viewport: any;
  scale: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvas || !canvasRef.current) return;

    const context = canvasRef.current.getContext("2d")!;
    canvasRef.current.width = canvas.width;
    canvasRef.current.height = canvas.height;
    context.drawImage(canvas, 0, 0);
  }, [canvas]);

  useEffect(() => {
    if (!textContent || !textLayerRef.current || !viewport) return;

    // テキストレイヤーをクリア
    textLayerRef.current.innerHTML = "";

    // PDF.jsの正式な変換マトリックス処理関数
    const multiplyMatrix = (m1: number[], m2: number[]): number[] => {
      return [
        m1[0] * m2[0] + m1[2] * m2[1],
        m1[1] * m2[0] + m1[3] * m2[1],
        m1[0] * m2[2] + m1[2] * m2[3],
        m1[1] * m2[2] + m1[3] * m2[3],
        m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
        m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
      ];
    };

    // スケール適用済みのviewportを作成
    const scaledViewport = {
      ...viewport,
      width: viewport.width * scale,
      height: viewport.height * scale,
      transform: [
        viewport.transform[0] * scale,
        viewport.transform[1] * scale,
        viewport.transform[2] * scale,
        viewport.transform[3] * scale,
        viewport.transform[4] * scale,
        viewport.transform[5] * scale,
      ],
    };

    // 各テキストアイテムをレンダリング
    textContent.forEach((item: TextItem) => {
      if (!item.str || !item.transform) return;

      const span = document.createElement("span");
      span.textContent = item.str;

      // PDF.js公式ドキュメントに従った座標変換
      // 1. scaledViewport.transformとitem.transformを合成
      let tx = multiplyMatrix(scaledViewport.transform, item.transform);

      // 2. Y軸反転行列 [1, 0, 0, -1, 0, 0] を適用
      tx = multiplyMatrix(tx, [1, 0, 0, -1, 0, 0]);

      // 3. フォントサイズを計算
      const fontSize = Math.sqrt(tx[2] * tx[2] + tx[3] * tx[3]);

      // 4. ベースライン調整を改善（PDF.jsの標準的な調整）
      // フォントサイズの約0.8倍を引く（より正確な調整）
      tx[5] -= fontSize * 0.8;

      // スタイル設定
      span.style.position = "absolute";
      span.style.left = `${tx[4]}px`;
      span.style.top = `${tx[5]}px`;
      span.style.fontSize = `${fontSize}px`;
      span.style.fontFamily = "sans-serif";
      span.style.color = "transparent";
      span.style.userSelect = "text";
      span.style.pointerEvents = "auto";
      span.style.cursor = "text";
      span.style.whiteSpace = "pre";
      span.style.transformOrigin = "left top"; // topに変更
      span.style.lineHeight = "1";

      // 水平スケーリングを適用
      if (fontSize > 0) {
        span.style.transform = `scaleX(${tx[0] / fontSize})`;
      }

      // デバッグ用：テキスト位置を確認するための背景色
      span.style.backgroundColor = "rgba(255, 0, 0, 0.1)";

      // 選択時の視覚的フィードバック
      span.addEventListener("mousedown", () => {
        span.style.backgroundColor = "rgba(0, 123, 255, 0.2)";
        span.style.color = "rgba(0, 0, 0, 0.8)";
      });

      span.addEventListener("mouseup", () => {
        setTimeout(() => {
          span.style.backgroundColor = "rgba(255, 0, 0, 0.1)";
          span.style.color = "transparent";
        }, 150);
      });

      textLayerRef.current?.appendChild(span);
    });
  }, [textContent, viewport, scale]);

  // スケール適用済みのサイズを計算
  const scaledWidth = viewport.width * scale;
  const scaledHeight = viewport.height * scale;

  return (
    <div className="relative inline-block shadow-lg">
      <canvas
        ref={canvasRef}
        className="block border border-gray-300"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      />

      {/* テキスト選択レイヤー */}
      <div
        ref={textLayerRef}
        className="absolute top-0 left-0 pointer-events-auto"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      />
    </div>
  );
}
