export default function TryOn() {
  return (
    <s-page heading="Virtual Try-On Studio" inlineSize="full">
      <iframe
        title="Storefront virtual try-on preview"
        src="/camera-test?embed=1"
        allow="camera; fullscreen"
        style={{
          display: "block",
          width: "100%",
          height: "calc(100vh - 92px)",
          minHeight: "640px",
          border: 0,
          background: "#121614",
        }}
      />
    </s-page>
  );
}
