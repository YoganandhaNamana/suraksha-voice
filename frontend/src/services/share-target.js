export function readShareTarget(search = window.location.search) {
  const params = new URLSearchParams(search);
  return {
    title: params.get("title") || "",
    text: params.get("text") || "",
    url: params.get("url") || "",
  };
}

