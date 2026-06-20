// Cloudflare Pages Function - GitHub OAuth 登录入口
// 当叔叔在 /admin 点"用 GitHub 登录"时，跳转到 GitHub 授权页面

export async function onRequest({ env }) {
  const clientId = env.GITHUB_CLIENT_ID;
  const scope = "repo,user";
  const state = crypto.randomUUID();

  const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=${scope}&state=${state}`;

  return Response.redirect(url, 302);
}
