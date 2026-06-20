// Cloudflare Pages Function - GitHub OAuth 回调处理
// GitHub 授权后跳回这里，用 code 换 access_token，传给 Decap CMS

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return new Response("Missing code parameter", { status: 400 });
  }

  // 用 code 换 access_token
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });

  const data = await res.json();
  const accessToken = data.access_token;

  if (!accessToken) {
    return new Response("Failed to get access token", { status: 400 });
  }

  // 返回一个页面，把 token 通过 postMessage 传给 Decap CMS
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Authenticating...</title>
</head>
<body>
  <p id="msg">正在登录...</p>
  <script>
    (function() {
      // 将 token 传给 Decap CMS
      window.postMessage({ type: "authorization", token: "${accessToken}" }, "*");
      document.getElementById("msg").textContent = "登录成功！请关闭此窗口。";
      setTimeout(function() {
        window.close();
      }, 1000);
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html" },
  });
}
