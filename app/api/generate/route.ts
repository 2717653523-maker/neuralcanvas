import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompt, style } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: '请输入描述' }, { status: 400 });
    }

    const apiKey = process.env.SILICONFLOW_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key 未配置' }, { status: 500 });
    }

    const stylePrompts: Record<string, string> = {
      default: '',
      'xiaohongshu': '，小红书风格，明亮清新，高级质感',
      'anime': '，二次元动漫风格，精致细节',
      'watercolor': '，水彩插画风格，柔和色调',
      'product': '，产品摄影风格，纯白背景，专业灯光',
      'cyberpunk': '，赛博朋克风格，霓虹灯光，未来感',
    };

    const finalPrompt = prompt + (stylePrompts[style] || '');

    const response = await fetch('https://api.siliconflow.cn/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'Tongyi-MAI/Z-Image-Turbo',
        prompt: finalPrompt,
        image_size: '1024x1024',
        n: 4,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: '生成失败', detail: err }, { status: 502 });
    }

    const data = await response.json();
    const imageUrls = data.images?.map((img: { url: string }) => img.url).filter(Boolean);

    if (!imageUrls || imageUrls.length === 0) {
      return NextResponse.json({ error: '未返回图片' }, { status: 502 });
    }

    return NextResponse.json({ imageUrls, prompt: finalPrompt });
  } catch (e) {
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
