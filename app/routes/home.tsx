import { PDFViewer } from "../pdf-viewer/PDFViewer";

const pdfUrl = "/sample.pdf";

export function meta() {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return (
    <div className="">
      <PDFViewer fileUrl={pdfUrl} />
    </div>
  );
}
