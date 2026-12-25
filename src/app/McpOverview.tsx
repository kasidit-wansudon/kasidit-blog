'use client';

import { useState, type ReactNode } from 'react';

import { useLanguage } from '@/components/LanguageProvider';
import type { Lang } from '@/lib/i18n';

function buildWorkflowOutput(query: string, lang: Lang) {
  const q = query.trim();
  const L = (th: string, en: string) => (lang === 'en' ? en : th);
  return [
    L(`เริ่ม workflow: ${q || '(ไม่มีคำค้น)'}`, `Start workflow: ${q || '(no search words)'}`),
    '',
    L('[1] gdrive.search: ค้นหาเอกสาร/โฟลเดอร์จากคำค้น', '[1] gdrive.search: find documents and folders'),
    `    query = '${q}'`,
    L(
      '    -> (ตัวอย่าง) ได้ไฟล์ที่เกี่ยวข้อง + gdrive:///... URI',
      '    -> (example) the matching files + gdrive:///... URI',
    ),
    '',
    L('[2] memory: บันทึกว่าไฟล์นี้คือแหล่งข้อมูลหลัก', '[2] memory: remember that this file is the main source'),
    "    remember(key='primary_doc', value='gdrive:///...')",
    '',
    L(
      '[3] brave-search: หาอ้างอิงภายนอก/วิธีทำงาน/แนวปฏิบัติ',
      '[3] brave-search: look for outside references and good practice',
    ),
    `    web_search('${q ? `${q} best practices` : 'best practices'}')`,
    L(
      '    -> (หมายเหตุ) ถ้า local_search โดน rate limit ให้ใช้ web_search แทน',
      '    -> (note) if local_search hits a rate limit, use web_search',
    ),
    '',
    L(
      '[4] deepwiki: ถ้าต้องอ่านโครงสร้าง repo เพื่อทำความเข้าใจระบบ',
      '[4] deepwiki: read the structure of a repo when you need to understand the system',
    ),
    L("    read_wiki_structure(repo='facebook/react') (ตัวอย่าง)", "    read_wiki_structure(repo='facebook/react') (example)"),
    '',
    L(
      '[5] สรุปผล: ส่งชื่อไฟล์/ลิงก์/ข้อเสนอแนะที่อ้างอิงได้ให้ทีม',
      '[5] Report: send the team file names, links and suggestions they can check',
    ),
  ].join('\n');
}

type Two = [th: ReactNode, en: ReactNode];

/** One card per MCP server: what it is good for, what it does well, where it falls short. */
const SERVERS: { name: string; tone: 'good' | 'warn'; use: Two; pros: Two[]; cons: Two[] }[] = [
  {
    name: 'gdrive',
    tone: 'good',
    use: ['เหมาะกับ “ค้น/อ่านไฟล์งาน”', 'Good for finding and reading work files'],
    pros: [
      ['ค้นหาไฟล์/โฟลเดอร์ได้เร็ว (เหมาะกับงานเอกสาร)', 'Finds files and folders fast (good for document work)'],
      [
        <>
          ได้ตัวระบุ resource (เช่น <code>gdrive:///...</code>) เพื่ออ้างอิงไฟล์ได้แม่น
        </>,
        <>
          Returns a resource identifier (such as <code>gdrive:///...</code>), so a file can be cited exactly
        </>,
      ],
      ['เหมาะกับ workflow: หาไฟล์ → สรุป → แชร์ลิงก์/ชื่อไฟล์ให้ทีม', 'Fits the workflow: find the file → summarize → share the link or name'],
    ],
    cons: [
      ['ต้อง auth ก่อน และสิทธิ์ไฟล์ขึ้นอยู่กับ account ที่ล็อกอิน', 'Needs sign-in first, and sees only what that account may see'],
      [
        <>
          รูปแบบ query อาจไม่รองรับแบบ Drive API 100% (ควรใช้ query สไตล์ search box เช่น <code>type:folder</code>)
        </>,
        <>
          Queries may not support everything the Drive API does (write them like in the search box, such as{' '}
          <code>type:folder</code>)
        </>,
      ],
      ['การไล่ “ไฟล์ในโฟลเดอร์” มักต้องมี folderId/URI ที่ชัดเจน', 'Listing the files of a folder usually needs its exact folderId or URI'],
    ],
  },
  {
    name: 'brave-search',
    tone: 'warn',
    use: ['เหมาะกับ “ข้อมูลใหม่/อ้างอิงภายนอก”', 'Good for new information and outside references'],
    pros: [
      ['ดึงข้อมูลจากเว็บแบบหลากหลาย เหมาะกับ best practices, ข่าว, docs', 'Reads widely from the web: best practices, news, docs'],
      ['ช่วยทำ “การอ้างอิง” ให้คำแนะนำมีหลักฐานจากภายนอก', 'Backs advice with outside sources'],
    ],
    cons: [
      ['เสี่ยงโดน rate limit (เจอแล้วใน local search)', 'Can hit rate limits (already seen in local search)'],
      ['ผลค้นหาอาจผันผวนตามเวลา/ภูมิภาค', 'Results can change with time and region'],
      ['ต้องระวังเรื่องข้อมูลส่วนตัว/ความลับขององค์กรเวลาใช้ค้นเว็บ', 'Keep personal data and company secrets out of web searches'],
    ],
  },
  {
    name: 'deepwiki',
    tone: 'good',
    use: ['เหมาะกับ “ถามโครงสร้าง repo / ทำความเข้าใจระบบ”', 'Good for asking about the structure of a repo'],
    pros: [
      ['ตอบคำถามเชิงโครงสร้างของ repo ได้ดี (เช่น architecture / modules)', 'Answers questions about structure well (architecture, modules)'],
      ['ช่วย onboarding ทีม/ทำความเข้าใจ dependency ได้ไว', 'Helps new people on the team understand dependencies quickly'],
    ],
    cons: [
      [
        'จำกัดเฉพาะ repo ที่รองรับ (โดยมากคือ GitHub) และไม่ใช่ข้อมูล runtime ของระบบคุณ',
        'Only for supported repos (mostly GitHub), and it does not know the running system',
      ],
      ['อาจไม่ทัน commit ล่าสุดเสมอ (ขึ้นกับแหล่งข้อมูล)', 'May be behind the latest commit'],
    ],
  },
  {
    name: 'memory',
    tone: 'good',
    use: ['เหมาะกับ “เก็บบริบทระยะยาว/กติกาโปรเจกต์”', 'Good for long-term context and project rules'],
    pros: [
      [
        'เก็บความรู้ที่ใช้ซ้ำได้ เช่น business rules, flow, mapping, checklist',
        'Keeps knowledge that is used again: business rules, flows, mappings, checklists',
      ],
      ['ลดการถามซ้ำ/ลดโอกาสทำผิดมาตรฐานทีม', 'Fewer repeated questions, fewer slips from the team standard'],
    ],
    cons: [
      [
        'ถ้าไม่ดูแล อาจ “เก่า/ผิด” ได้ ต้องมีการ update/ลบเมื่อ rule เปลี่ยน',
        'Goes stale without care: update or delete entries when a rule changes',
      ],
      ['ควรหลีกเลี่ยงการเก็บความลับสำคัญลง memory ถ้าไม่จำเป็น', 'Do not store important secrets in it unless you must'],
    ],
  },
];

export default function McpOverview() {
  const { lang } = useLanguage();
  const L = <T,>(th: T, en: T): T => (lang === 'en' ? en : th);
  const defaultQuery = 'leave approval flow';
  const [query, setQuery] = useState(defaultQuery);
  const [shown, setShown] = useState<string | null>(defaultQuery);

  return (
    <div className="mcp-wrap">
      <div className="mcp-header">
        <div className="mcp-inner">
          <h3 className="mcp-h1">
            {L(
              'MCP (Model Context Protocol) — สรุปข้อดี/ข้อเสีย + ตัวอย่างการทำงานร่วมกัน',
              'MCP (Model Context Protocol): strengths, limits, and how the servers work together',
            )}
          </h3>
          <div className="mcp-sub">
            {L('ครอบคลุม MCP ที่ใช้งานอยู่:', 'Covers the MCP servers in use:')} <b>gdrive</b>, <b>brave-search</b>,{' '}
            <b>deepwiki</b>, <b>memory</b>
          </div>
          <nav className="mcp-nav" aria-label={L('หัวข้อของ MCP overview', 'MCP overview sections')}>
            <a href="#mcp-overview">{L('ภาพรวม', 'Overview')}</a>
            <a href="#mcp-proscons">{L('ข้อดี/ข้อเสีย', 'Strengths and limits')}</a>
            <a href="#mcp-collab">{L('ตัวอย่างทำงานร่วมกัน', 'Working together')}</a>
            <a href="#mcp-notes">{L('ข้อควรระวัง', 'Watch out for')}</a>
          </nav>
        </div>
      </div>

      <div className="mcp-main mcp-inner">
        <section id="mcp-overview" className="mcp-section">
          <div className="mcp-grid">
            <div className="mcp-card mcp-span-8">
              <div className="mcp-title-row">
                <h4 className="mcp-h2">{L('ภาพรวม MCP', 'MCP in short')}</h4>
                <span className="mcp-pill mcp-pill-good">{L('แนวคิดหลัก: Tooling แบบปลั๊กอิน', 'Main idea: tools as plug-ins')}</span>
              </div>
              <div className="mcp-kvs">
                <div className="mcp-kv">
                  <div className="mcp-k">{L('MCP คืออะไร', 'What MCP is')}</div>
                  <div className="mcp-v">
                    {L(
                      'มาตรฐานการเชื่อม “AI Assistant” กับ “เครื่องมือ/ข้อมูลภายนอก” ผ่านชุด tool ที่เรียกใช้ได้ (เช่น search, drive, wiki, memory)',
                      'A standard that connects an AI assistant with outside tools and data, through tools it can call (search, drive, wiki, memory)',
                    )}
                  </div>
                </div>
                <div className="mcp-kv">
                  <div className="mcp-k">{L('ทำไมถึงดี', 'Why it helps')}</div>
                  <div className="mcp-v">
                    {L(
                      'แยกความรับผิดชอบชัดเจน: AI ทำ reasoning/ตัดสินใจ ส่วน MCP ทำงานเฉพาะทาง (ค้นหาไฟล์, ดึงข้อมูล repo, ค้นเว็บ, เก็บความจำ)',
                      'Clear split of work: the AI reasons and decides, MCP does the special jobs (find files, read a repo, search the web, keep memory)',
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mcp-card mcp-span-4">
              <div className="mcp-title-row">
                <h4 className="mcp-h2">{L('สถานะจากการทดสอบล่าสุด', 'State at the last test')}</h4>
                <span className="mcp-pill mcp-pill-warn">{L('สรุปเร็ว', 'In short')}</span>
              </div>
              <ul className="mcp-list">
                {['gdrive', 'deepwiki', 'memory'].map((name) => (
                  <li key={name}>
                    <b>{name}</b>: {L('ใช้งานได้', 'works')}
                  </li>
                ))}
                <li>
                  <b>brave-search</b>:{' '}
                  {L('web search ใช้ได้ แต่ local search โดน rate limit', 'web search works, local search hit a rate limit')}
                </li>
              </ul>
              <div className="mcp-divider" />
              <div className="mcp-note">
                {L('หมายเหตุ: บาง server ไม่รองรับ', 'Note: some servers do not support')} <code>resources</code>{' '}
                {L('เป็นเรื่องปกติ (ไม่ได้แปลว่าเสีย)', 'and that is normal (it does not mean they are broken)')}
              </div>
            </div>
          </div>
        </section>

        <section id="mcp-proscons" className="mcp-section">
          <h4 className="mcp-h2">{L('ข้อดี/ข้อเสีย (แยกตาม MCP)', 'Strengths and limits, server by server')}</h4>
          <div className="mcp-grid">
            {SERVERS.map((s) => (
              <div key={s.name} className="mcp-card mcp-span-6">
                <div className="mcp-title-row">
                  <h5 className="mcp-h3">{s.name}</h5>
                  <span className={`mcp-pill mcp-pill-${s.tone}`}>{L(...s.use)}</span>
                </div>
                <div className="mcp-kvs">
                  {[
                    { title: L('ข้อดี', 'Strengths'), items: s.pros },
                    { title: L('ข้อเสีย/ข้อจำกัด', 'Limits'), items: s.cons },
                  ].map(({ title, items }) => (
                    <div key={title} className="mcp-kv">
                      <div className="mcp-k">{title}</div>
                      <div className="mcp-v">
                        <ul className="mcp-list">
                          {items.map(([th, en], i) => (
                            <li key={i}>{L(th, en)}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="mcp-collab" className="mcp-section">
          <h4 className="mcp-h2">{L('ตัวอย่างการทำงานร่วมกัน (Workflow Demo)', 'Working together (workflow demo)')}</h4>
          <div className="mcp-grid">
            <div className="mcp-card mcp-span-8">
              <div className="mcp-title-row">
                <h5 className="mcp-h3">
                  {L(
                    'Scenario: “หาเอกสารงานใน Drive แล้วหาข้อมูลอ้างอิง + เก็บความจำสำหรับรอบถัดไป”',
                    'Scenario: find a work document in Drive, look for references, remember both for next time',
                  )}
                </h5>
                <span className="mcp-pill mcp-pill-good">gdrive + brave-search + deepwiki + memory</span>
              </div>

              <div className="mcp-demo">
                <div className="mcp-row">
                  <input
                    type="text"
                    aria-label={L('คำค้นของตัวอย่าง', 'Search words for the demo')}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button type="button" onClick={() => setShown(query)}>
                    {L('จำลองการไหลของงาน', 'Run the demo')}
                  </button>
                  <button type="button" onClick={() => setShown(null)}>
                    {L('ล้าง', 'Clear')}
                  </button>
                </div>
                <div className="mcp-note">
                  {L(
                    '*เดโมนี้เป็น “ตัวอย่างการทำงานร่วมกัน” แบบอธิบายขั้นตอน (หน้าเว็บไม่ได้เรียก MCP จริงจาก browser)',
                    '*This demo only explains the steps. The page does not call any MCP server.',
                  )}
                </div>
                <pre className="mcp-code" aria-live="polite" tabIndex={0}>
                  {shown === null ? '' : buildWorkflowOutput(shown, lang)}
                </pre>
              </div>
            </div>

            <div className="mcp-card mcp-span-4">
              <div className="mcp-title-row">
                <h5 className="mcp-h3">{L('ตัวอย่างผลที่เคยเจอจริง (จากการทดสอบ)', 'Results seen in a real test')}</h5>
                <span className="mcp-pill mcp-pill-warn">{L('ตัวอย่าง', 'Example')}</span>
              </div>
              <pre className="mcp-code" tabIndex={0}>
                {L(
                  `gdrive resource ตัวอย่าง:
- gdrive:///<file-id> (ชื่อไฟล์)

deepwiki ตัวอย่าง:
- facebook/react: อ่านโครงสร้างเอกสารได้

brave-search ตัวอย่าง:
- web_search: ใช้ได้
- local_search: rate limit exceeded (ต้องรอ/ลดความถี่)`,
                  `gdrive resource:
- gdrive:///<file-id> (file name)

deepwiki:
- facebook/react: structure of the docs can be read

brave-search:
- web_search: works
- local_search: rate limit exceeded (wait, or ask less often)`,
                )}
              </pre>
            </div>
          </div>

          <div className="mcp-card mcp-after">
            <h5 className="mcp-h3">{L('Pseudo-calls (มองเป็นท่อเดียวกัน)', 'Pseudo-calls (seen as one pipe)')}</h5>
            <pre className="mcp-code" tabIndex={0}>
              {L(
                `1) gdrive: ค้นหาไฟล์งาน
   search("leave approval flow")
   -> ได้ไฟล์ spreadsheet ที่เกี่ยวข้อง + URI

2) memory: จำว่าไฟล์/โฟลเดอร์ไหนคือแหล่งข้อมูลหลัก
   remember({ key: "leave_flow_sheet", value: "gdrive:///..." })

3) brave-search: หา best practice/อ้างอิงภายนอก (ถ้าจำเป็น)
   web_search("dingtalk approval flow best practices")

4) deepwiki: ถ้าต้องอ่านโครงสร้าง repo library หรือ framework
   ask_question(repo="...")

5) สรุปผลให้ทีม/ทำ action ต่อ (เช่น สร้าง PR, ปรับ flow, ทำ checklist)`,
                `1) gdrive: find the work file
   search("leave approval flow")
   -> the matching spreadsheet + its URI

2) memory: remember which file or folder is the main source
   remember({ key: "leave_flow_sheet", value: "gdrive:///..." })

3) brave-search: best practice and outside references (if needed)
   web_search("dingtalk approval flow best practices")

4) deepwiki: when a library or framework repo has to be understood
   ask_question(repo="...")

5) Report to the team or act on it (open a PR, change the flow, write a checklist)`,
              )}
            </pre>
          </div>
        </section>

        <section id="mcp-notes" className="mcp-section">
          <h4 className="mcp-h2">{L('ข้อควรระวังเวลาใช้หลาย MCP ร่วมกัน', 'Watch out when several servers work together')}</h4>
          <div className="mcp-grid">
            <div className="mcp-card mcp-span-6">
              <h5 className="mcp-h3">{L('การจัดการสิทธิ์/ข้อมูล', 'Access and data')}</h5>
              <ul className="mcp-list">
                <li>
                  {L(
                    'อย่าเอาข้อมูลลับ (token/keys/ข้อมูลส่วนบุคคล) ไปค้นเว็บ',
                    'Never put secrets (tokens, keys, personal data) into a web search',
                  )}
                </li>
                <li>{L('gdrive เห็นได้เท่ากับสิทธิ์ของ account ที่ auth', 'gdrive sees exactly what the signed-in account may see')}</li>
                <li>
                  {L(
                    'memory ควรเก็บเฉพาะ rule/ความรู้ที่จำเป็นและไม่ sensitive',
                    'memory should hold only needed rules and knowledge, nothing sensitive',
                  )}
                </li>
              </ul>
            </div>
            <div className="mcp-card mcp-span-6">
              <h5 className="mcp-h3">{L('ความเสถียร/ข้อจำกัด', 'Stability and limits')}</h5>
              <ul className="mcp-list">
                <li>
                  {L(
                    'brave-search อาจโดน rate limit: ลดความถี่, แคชผล, ใช้ web_search แทน local_search',
                    'brave-search may hit a rate limit: ask less often, cache results, use web_search instead of local_search',
                  )}
                </li>
                <li>
                  {L('query ของ gdrive ควรใช้แบบ search box (เช่น', 'Write gdrive queries like in the search box (such as')}{' '}
                  <code>type:folder</code>
                  {L(') ถ้าแบบ API ไม่ติด', ') if the API style finds nothing')}
                </li>
                <li>
                  {L('deepwiki เป็นเอกสาร repo ไม่ใช่ runtime state ของระบบ', 'deepwiki knows the documents of a repo, not the running system')}
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <div className="mcp-footer">
        <div className="mcp-inner mcp-small">
          {L(
            'หน้าเอกสารนี้ถูกสร้างเพื่อใช้อธิบาย “ข้อดี/ข้อเสียของ MCP” และ “แนวทางทำงานร่วมกัน”',
            'Written to explain the strengths and limits of MCP and how the servers can work together',
          )}
        </div>
      </div>

      <style jsx global>{`
        .mcp-wrap {
          --bg: #0b1020;
          --card: #121a33;
          --muted: #93a4c7;
          --text: #e8eefc;
          --accent: #7aa7ff;
          --good: #2dd4bf;
          --bad: #fb7185;
          --warn: #fbbf24;
          --border: rgba(255, 255, 255, 0.08);
          --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
            'Liberation Mono', 'Courier New', monospace;
          --sans: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto,
            Helvetica, Arial, 'Apple Color Emoji', 'Segoe UI Emoji';

          color: var(--text);
          background: radial-gradient(
              1200px 800px at 20% -10%,
              rgba(122, 167, 255, 0.25),
              transparent 45%
            ),
            radial-gradient(
              1000px 600px at 90% 10%,
              rgba(45, 212, 191, 0.18),
              transparent 40%
            ),
            var(--bg);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 18px;
          overflow: hidden;
        }

        .mcp-inner {
          max-width: 1100px;
          margin: 0 auto;
        }

        .mcp-header {
          padding: 22px 16px 12px;
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(10px);
          background: rgba(11, 16, 32, 0.6);
        }

        .mcp-main {
          padding: 18px 16px;
        }

        .mcp-after {
          margin-top: 14px;
        }

        .mcp-section {
          scroll-margin-top: 90px;
          margin: 16px 0 26px;
        }

        .mcp-h1 {
          margin: 0;
          font-size: 18px;
          letter-spacing: 0.2px;
          font-family: var(--sans);
        }

        .mcp-h2 {
          margin: 0 0 10px;
          font-size: 16px;
          font-family: var(--sans);
        }

        .mcp-h3 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #d7e3ff;
          font-family: var(--sans);
        }

        .mcp-sub {
          margin-top: 6px;
          color: var(--muted);
          font-size: 13px;
        }

        .mcp-nav {
          margin-top: 14px;
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .mcp-nav a {
          text-decoration: none;
          color: var(--text);
          padding: 8px 10px;
          border: 1px solid var(--border);
          border-radius: 10px;
          font-size: 13px;
          background: rgba(255, 255, 255, 0.03);
        }

        .mcp-nav a:hover {
          border-color: rgba(122, 167, 255, 0.35);
        }

        .mcp-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 14px;
        }

        .mcp-card {
          grid-column: span 12;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.04),
            rgba(255, 255, 255, 0.02)
          );
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 14px;
        }

        @media (min-width: 900px) {
          .mcp-span-6 {
            grid-column: span 6;
          }
          .mcp-span-8 {
            grid-column: span 8;
          }
          .mcp-span-4 {
            grid-column: span 4;
          }
        }

        .mcp-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 6px 12px;
          margin-bottom: 10px;
        }

        .mcp-title-row .mcp-h2,
        .mcp-title-row .mcp-h3 {
          margin: 0;
        }

        .mcp-pill {
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 999px;
          border: 1px solid var(--border);
          color: var(--muted);
        }

        .mcp-pill-good {
          color: var(--good);
          border-color: rgba(45, 212, 191, 0.35);
        }

        .mcp-pill-warn {
          color: var(--warn);
          border-color: rgba(251, 191, 36, 0.35);
        }

        .mcp-kvs {
          display: grid;
          gap: 10px;
        }

        .mcp-kv {
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 10px;
          background: rgba(0, 0, 0, 0.12);
        }

        .mcp-k {
          font-weight: 600;
          font-size: 13px;
          font-family: var(--sans);
        }

        .mcp-v {
          color: var(--muted);
          font-size: 13px;
          margin-top: 4px;
        }

        .mcp-list {
          margin: 0;
          padding-left: 18px;
          color: var(--muted);
          font-size: 13px;
        }

        .mcp-list li {
          margin: 6px 0;
        }

        .mcp-code {
          font-family: var(--mono);
          font-size: 12px;
          background: rgba(0, 0, 0, 0.24);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 10px;
          overflow: auto;
          color: #dbe7ff;
          white-space: pre;
          margin: 0;
        }

        .mcp-demo {
          display: grid;
          gap: 12px;
        }

        .mcp-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          align-items: center;
        }

        .mcp-row input[type='text'] {
          flex: 1 1 260px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: rgba(0, 0, 0, 0.18);
          color: var(--text);
        }

        .mcp-row button {
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid rgba(122, 167, 255, 0.35);
          background: rgba(122, 167, 255, 0.12);
          color: var(--text);
          cursor: pointer;
          font-weight: 600;
        }

        .mcp-row button:hover {
          background: rgba(122, 167, 255, 0.18);
        }

        .mcp-note {
          color: var(--muted);
          font-size: 12px;
        }

        .mcp-divider {
          height: 1px;
          background: var(--border);
          margin: 12px 0;
        }

        .mcp-footer {
          padding: 16px 16px 18px;
          border-top: 1px solid var(--border);
          color: var(--muted);
        }

        .mcp-small {
          font-size: 12px;
        }
      `}</style>
    </div>
  );
}
