import { fixture, PAMPHLET, WEB_SITE, type App } from "./app";

/**
 * spec の前提をつくる手順（撮影も検証もしない。速く・同じ状態に着くことだけが仕事）。
 * spec はほかの spec の結果に頼らず、ここを組み合わせて自分の前提を用意する。
 * 終わったときのサインイン中の人は各関数の説明のとおり（次の手順の頭で signInAs し直してよい）
 */

/**
 * 制作者が制作物に最初の版を出す。終わると制作者のまま、第1版（/v/1）を開いている。
 * ready は紙面の描き終わりの待ち方（既定は PDF）
 */
export async function submitFirstRevision(
  app: App,
  title = PAMPHLET,
  files = [fixture("sample.pdf")],
  ready?: () => Promise<unknown>,
) {
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork(title);
  await app.uploadRevision("最初の版を提出", files, "初稿。", () => app.tickSelfChecks());
  const revisionPath = await app.confirmRevision(1, ready);
  return { workPath, revisionPath };
}

/** 制作者が制作物に文章（テキスト）だけの最初の版を出す。終わると制作者のまま、第1版（/v/1）の本文を開いている */
export async function submitFirstTextRevision(app: App, title = PAMPHLET) {
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork(title);
  await app.uploadRevision("最初の版を提出", [fixture("greeting.txt")], "初稿。", () =>
    app.tickSelfChecks(),
  );
  const revisionPath = await app.confirmRevision(1, () => app.textReady());
  return { workPath, revisionPath };
}

/** 制作者が次の版を出す（制作物の版を開いている前提）。終わると新しい版を開いている */
export async function submitNextRevision(
  app: App,
  n: number,
  summary = `第${n}版。`,
  files = [fixture("sample.pdf")],
) {
  await app.drawer("版");
  await app.uploadRevision("新しい版を提出", files, summary);
  return app.confirmRevision(n);
}

/** 主管が校正者を 1 人割り当てる。終わると主管のまま、制作物を開いている */
export async function assignReviewer(app: App, workPath: string, title: string = PAMPHLET) {
  const reviewer = await app.user("mock-nogiku-reviewer");
  await app.signInAs("mock-nogiku-manager");
  // 校正者は制作物一覧の「担当者」のセルから選ぶ（情報タブからは割り当てない）
  const dialog = await app.openReviewersFromList(title);
  await app.pickUser(dialog, reviewer.name);
  await dialog.locator("m3e-button", { hasText: "保存" }).click();
  await app.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
  await app.go(workPath);
  await app.pdfReady();
  return reviewer;
}

/** 校正者が版に位置なしのコメントを付ける。終わると校正者のまま、その版を開いている */
export async function reviewerComments(app: App, revisionPath: string, body: string) {
  await app.signInAs("mock-nogiku-reviewer");
  await app.go(revisionPath);
  await app.pdfReady();
  await app.drawer("コメント");
  await app.freeComment(body);
}

/**
 * 制作者が Web の制作物（デモでは添付の無い第1版がある）にサイトの URL だけで次の版を出す。終わると制作者のまま、その版を開いている。
 * サイトはブリッジの無い空のページを返す（外へは出ない）ので、ライブ表示は「埋め込めない」になる
 */
export async function submitWebLink(app: App, title = WEB_SITE) {
  const page = app.page;
  await page.route("https://example.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>x</title>",
    }),
  );
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork(title);
  await app.drawer("版");
  await app.btn("新しい版を提出").click();
  await page.waitForSelector('m3e-dialog[open] input[type="url"]');
  await page.fill("m3e-dialog[open] textarea >> nth=0", "初稿。");
  await page.fill('m3e-dialog[open] input[type="url"]', "https://example.com/");
  await app.dialog().locator("m3e-button", { hasText: "提出する" }).click();
  await page.waitForURL(/\/v\/2$/, { timeout: 15_000 });
  return { workPath, revisionPath: new URL(page.url()).pathname };
}
