"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Download, ZoomIn, Wand2, ImageIcon, History, Settings, Sparkles, Lightbulb } from "lucide-react";

const COST = 2, INITIAL_CREDITS = 20, DAILY_CREDITS = 5;
interface H { id: string; prompt: string; imageUrls: string[]; style: string; createdAt: number; }
const inspirations = [
  { prompt: "一只戴着墨镜的橘猫，坐在沙滩上喝椰子汁，阳光明媚", style: "xiaohongshu", icon: "🐱", label: "萌宠日常" },
  { prompt: "赛博朋克风格的城市夜景，霓虹灯，雨中街道，未来感", style: "cyberpunk", icon: "🏙️", label: "未来都市" },
  { prompt: "水彩风格的樱花树下，一个小女孩在读书，柔和色调", style: "watercolor", icon: "🌸", label: "治愈插画" },
  { prompt: "纯白色背景上的红色运动鞋，产品摄影，专业灯光", style: "product", icon: "👟", label: "产品展示" },
  { prompt: "二次元动漫少女，蓝发，星空背景，精致细节", style: "anime", icon: "✨", label: "动漫角色" },
  { prompt: "极简主义客厅设计，米色沙发，落地窗，绿植", style: "xiaohongshu", icon: "🏠", label: "室内设计" },
];
const styleLabel: Record<string, string> = { default: "默认", xiaohongshu: "小红书", anime: "二次元", watercolor: "水彩", product: "产品图", cyberpunk: "赛博朋克" };

export default function Home() {
  const [prompt, setPrompt] = useState(""), [style, setStyle] = useState("default"), [loading, setLoading] = useState(false), [result, setResult] = useState<string[] | null>(null), [credits, setCredits] = useState(INITIAL_CREDITS), [history, setHistory] = useState<H[]>([]), [error, setError] = useState(""), [previewUrl, setPreviewUrl] = useState<string | null>(null), [activeTab, setActiveTab] = useState("generate");

  useEffect(() => {
    const saved = localStorage.getItem("credits"), savedHistory = localStorage.getItem("history"), lastCheck = localStorage.getItem("lastCheck"), today = new Date().toDateString();
    let currentCredits = saved ? parseInt(saved, 10) : INITIAL_CREDITS;
    if (lastCheck !== today) { currentCredits += DAILY_CREDITS; localStorage.setItem("lastCheck", today); }
    setCredits(currentCredits); localStorage.setItem("credits", String(currentCredits));
    if (savedHistory) { try { setHistory(JSON.parse(savedHistory)); } catch {} }
  }, []);

  const generate = async (op?: string, os?: string) => {
    setError(""); const fp = op || prompt, fs = os || style;
    if (!fp.trim()) { setError("请输入图片描述"); return; }
    if (credits < COST) { setError("积分不足，每日签到可领取积分"); return; }
    setLoading(true); setResult(null); if (op) { setPrompt(fp); setStyle(fs); }
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: fp, style: fs }) });
      const data = await res.json(); if (!res.ok) { setError(data.error || "生成失败"); setLoading(false); return; }
      const nc = credits - COST; setCredits(nc); localStorage.setItem("credits", String(nc)); setResult(data.imageUrls);
      const item: H = { id: Date.now().toString(), prompt: data.prompt, imageUrls: data.imageUrls || [], style: fs, createdAt: Date.now() };
      const nh = [item, ...history].slice(0, 20); setHistory(nh); localStorage.setItem("history", JSON.stringify(nh));
    } catch { setError("网络错误，请重试"); } finally { setLoading(false); }
  };

  const download = async (url: string, fn?: string) => {
    try { const r = await fetch(url), b = await r.blob(), bu = window.URL.createObjectURL(b), a = document.createElement("a"); a.href = bu; a.download = fn || `ai-image-${Date.now()}.png`; document.body.appendChild(a); a.click(); document.body.removeChild(a); window.URL.revokeObjectURL(bu); } catch { window.open(url, "_blank"); }
  };

  const Img = ({ u, p, s, small }: { u: string; p: string; s: string; small?: boolean }) => (
    <div className="group cursor-pointer overflow-hidden rough-border bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1 hover:rotate-1">
      <div className="relative"><img src={u} alt={p} className="aspect-square w-full object-cover" />
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Button size="icon" variant="ghost" className={`${small ? "h-8 w-8" : "h-9 w-9"} text-white transition-transform hover:scale-110 hover:bg-white/20`} onClick={(e) => { e.stopPropagation(); setPreviewUrl(u); }}><ZoomIn className={small ? "h-4 w-4" : "h-5 w-5"} /></Button>
          <Button size="icon" variant="ghost" className={`${small ? "h-8 w-8" : "h-9 w-9"} text-white transition-transform hover:scale-110 hover:bg-white/20`} onClick={(e) => { e.stopPropagation(); download(u); }}><Download className={small ? "h-4 w-4" : "h-5 w-5"} /></Button>
        </div>
      </div>
      <div className={small ? "p-2" : "p-3"}><p className={`${small ? "truncate" : "line-clamp-2 mb-1"} text-xs ${small ? "text-[#71717A]" : "text-[#18181B]"}`}>{p}</p><Badge variant="outline" className="mt-1 rough-border text-xs text-[#71717A]">{styleLabel[s] || s}</Badge></div>
    </div>
  );

  return (
    <div className="flex h-screen paper-texture">
      <aside className="flex w-16 flex-col items-center border-r border-[#E4E4E7] bg-white py-6 tilt-slight-right">
        <div className="mb-8 flex h-10 w-10 items-center justify-center rough-border bg-[#18181B] text-white shadow-sm transition-transform hover:scale-105 hover:rotate-2"><Sparkles className="h-5 w-5" /></div>
        <nav className="flex flex-col gap-4">
          {[{ id: "generate", i: Wand2, l: "生成" },{ id: "history", i: History, l: "历史" },{ id: "settings", i: Settings, l: "设置" }].map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex h-10 w-10 items-center justify-center rough-border transition-all duration-300 ${activeTab === item.id ? "bg-[#18181B] text-white shadow-sm" : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"}`} title={item.l}><item.i className="h-5 w-5" /></button>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#E4E4E7] bg-white/80 px-8 backdrop-blur-sm">
          <div><h1 className="font-handwriting text-2xl font-bold tracking-tight text-[#18181B] tilt-slight-left">NeuralCanvas</h1><p className="text-xs text-[#71717A]">让创意触手可及</p></div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="rough-border bg-[#F4F4F5] text-[#18181B] transition-all hover:bg-[#E4E4E7]"><Sparkles className="mr-1 h-3.5 w-3.5 text-[#EC4899]" />积分: {credits}</Badge>
            <Button size="sm" className="rough-border bg-[#18181B] px-5 text-white shadow-sm transition-all hover:bg-[#27272A] hover:shadow-md hover:rotate-1">升级会员</Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8">
          <div className="mx-auto max-w-6xl">
            {activeTab === "generate" && (
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 flex flex-col gap-6 lg:col-span-5">
                  <Card className="tilt-left border-[#E4E4E7] shadow-sm transition-all hover:shadow-md">
                    <CardContent className="space-y-5 p-6">
                      <div><label className="mb-2 flex items-center gap-2 text-sm font-medium text-[#18181B]"><ImageIcon className="h-4 w-4 text-[#EC4899]" />图片描述</label>
                        <Textarea placeholder="例如：一只戴着墨镜的橘猫，坐在沙滩上喝椰子汁，阳光明媚..." value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} className="rough-border border-[#E4E4E7] bg-white text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus-visible:border-[#EC4899] focus-visible:ring-[#EC4899]/20" /></div>
                      <div><label className="mb-2 block text-sm font-medium text-[#18181B]">风格</label>
                        <Select value={style} onValueChange={(v) => setStyle(v || "default")}>
                          <SelectTrigger className="rough-border border-[#E4E4E7] bg-white text-[#18181B] transition-colors"><SelectValue /></SelectTrigger>
                          <SelectContent className="rough-border border-[#E4E4E7] bg-white">{["default","xiaohongshu","anime","watercolor","product","cyberpunk"].map((s) => <SelectItem key={s} value={s}>{styleLabel[s]}</SelectItem>)}</SelectContent>
                        </Select></div>
                      <Button onClick={() => generate()} disabled={loading} className="w-full rough-border bg-[#EC4899] text-white shadow-sm transition-all hover:bg-[#DB2777] hover:shadow-md hover:rotate-1 active:scale-[0.98]">
                        {loading ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />生成中...</span> : <span className="flex items-center gap-2"><Wand2 className="h-4 w-4" />生成图片 (-{COST} 积分)</span>}
                      </Button>
                      {error && <p className="text-center text-sm text-[#EF4444]">{error}</p>}
                    </CardContent>
                  </Card>

                  <Card className="tilt-right tape-sticker border-[#E4E4E7] shadow-sm">
                    <CardContent className="p-6">
                      <h3 className="mb-4 flex items-center gap-2 text-sm font-medium text-[#18181B]"><Lightbulb className="h-4 w-4 text-[#EC4899]" />灵感库</h3>
                      <div className="grid grid-cols-2 gap-3">{inspirations.map((item, idx) => (
                        <button key={idx} onClick={() => generate(item.prompt, item.style)} disabled={loading} className={`flex items-start gap-3 rough-border p-3 text-left transition-all hover:shadow-sm active:scale-[0.98] disabled:opacity-50 ${idx % 2 === 0 ? "bg-[#F4F4F5] hover:bg-[#E4E4E7]" : "bg-white border border-[#E4E4E7] hover:bg-[#FAFAFA]"}`}>
                          <span className="text-xl">{item.icon}</span><div><p className="text-xs font-medium text-[#18181B]">{item.label}</p><p className="mt-0.5 line-clamp-2 text-[11px] text-[#71717A]">{item.prompt}</p></div>
                        </button>
                      ))}</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="col-span-12 lg:col-span-7">
                  <Card className="h-full min-h-[400px] tilt-right border-[#E4E4E7] shadow-sm transition-all hover:shadow-md">
                    <CardContent className="flex h-full flex-col items-center justify-center p-6">
                      {loading ? <div className="grid w-full grid-cols-2 gap-3">{[0,1,2,3].map((i) => <div key={i} className="aspect-square animate-pulse rough-border bg-[#F4F4F5]" style={{ animationDelay: `${i * 150}ms` }} />)}</div>
                      : result ? <div className="grid w-full grid-cols-2 gap-3">{result.map((url, idx) => (
                        <div key={idx} className={`group relative overflow-hidden rough-border transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${idx % 2 === 0 ? "tilt-slight-left" : "tilt-slight-right"}`} style={{ animationDelay: `${idx * 100}ms` }}>
                          <img src={url} alt={`生成结果 ${idx + 1}`} className="aspect-square w-full object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                            <Button size="icon" variant="ghost" className="h-9 w-9 text-white transition-transform hover:scale-110 hover:bg-white/20" onClick={() => setPreviewUrl(url)}><ZoomIn className="h-5 w-5" /></Button>
                            <Button size="icon" variant="ghost" className="h-9 w-9 text-white transition-transform hover:scale-110 hover:bg-white/20" onClick={() => download(url)}><Download className="h-5 w-5" /></Button>
                          </div>
                        </div>
                      ))}</div>
                      : <div className="flex flex-col items-center justify-center py-20 text-[#A1A1AA]"><div className="mb-4 flex h-20 w-20 items-center justify-center rough-border bg-[#F4F4F5] tilt-slight-left"><ImageIcon className="h-10 w-10 opacity-40" /></div><p className="text-sm">你的作品将在这里展示</p><p className="mt-1 text-xs text-[#A1A1AA]">一次生成 4 张不同变体</p></div>}
                    </CardContent>
                  </Card>
                </div>

                {history.length > 0 && (
                  <Card className="col-span-12 tilt-left border-[#E4E4E7] shadow-sm transition-all hover:shadow-md">
                    <CardContent className="p-6">
                      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#18181B]"><History className="h-5 w-5 text-[#EC4899]" /><span className="pencil-underline">最近创作</span></h2>
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">{history.map((item) => <Img key={item.id} u={item.imageUrls[0]} p={item.prompt} s={item.style} small />)}</div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {activeTab === "history" && (
              <Card className="tilt-left border-[#E4E4E7] shadow-sm transition-all hover:shadow-md">
                <CardContent className="p-6">
                  <h2 className="mb-6 text-lg font-semibold text-[#18181B] font-handwriting">全部历史记录</h2>
                  {history.length === 0 ? <div className="flex flex-col items-center justify-center py-20 text-[#A1A1AA]"><History className="mb-4 h-16 w-16 opacity-30 tilt-slight-right" /><p>还没有创作记录</p></div>
                  : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{history.map((item) => <Img key={item.id} u={item.imageUrls[0]} p={item.prompt} s={item.style} />)}</div>}
                </CardContent>
              </Card>
            )}

            {activeTab === "settings" && (
              <Card className="tilt-right border-[#E4E4E7] shadow-sm transition-all hover:shadow-md">
                <CardContent className="p-6">
                  <h2 className="mb-6 text-lg font-semibold text-[#18181B] font-handwriting">设置</h2>
                  <div className="space-y-4 text-sm text-[#18181B]">
                    {[{l:"当前积分",v:credits,c:"text-[#EC4899]"},{l:"每日签到奖励",v:`+${DAILY_CREDITS} 积分`},{l:"每次生成消耗",v:`${COST} 积分`}].map((x) => (
                      <div key={x.l} className="flex items-center justify-between rough-border bg-white p-4 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"><span>{x.l}</span><span className={`font-bold ${x.c || ""}`}>{x.v}</span></div>
                    ))}
                    <Button variant="outline" className="w-full rough-border border-[#E4E4E7] text-[#EC4899] transition-all hover:bg-[#F4F4F5] hover:shadow-sm hover:rotate-1" onClick={() => { if (confirm("确定要清空所有本地数据吗？")) { localStorage.clear(); window.location.reload(); } }}>清除所有数据</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

      <Dialog open={!!previewUrl} onOpenChange={() => setPreviewUrl(null)}>
        <DialogContent className="max-w-4xl rough-border border-[#E4E4E7] bg-white">
          <DialogTitle className="sr-only">图片预览</DialogTitle>
          {previewUrl && <div className="space-y-4"><img src={previewUrl} alt="预览" className="w-full rough-border" /><div className="flex justify-center"><Button onClick={() => download(previewUrl)} className="rough-border bg-[#EC4899] text-white transition-all hover:bg-[#DB2777] hover:shadow-md hover:rotate-1"><Download className="mr-2 h-4 w-4" />下载原图</Button></div></div>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
