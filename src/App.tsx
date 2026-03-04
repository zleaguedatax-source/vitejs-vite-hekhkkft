import { useState } from 'react';

const FRANCHISES = [
  'Chiki Uno',
  'Data-X',
  'Wifisfuneral',
  'Rose of England',
  'Lil ZX',
  'Jaybird.mov',
  'T-shirt Museum',
  'AF1cianado',
  'Hombre Gallery',
  'Associated Act',
  'Queen Street Radio',
  'HAUS6 Agency',
  'TyBass',
  'Fresh The Prophet',
  'Tr-909.cloud',
  'Baresignal',
  '65 Waxx',
  'Crvdz',
  'OG Spaceman',
  'Prod by Orso',
  'Pretty Math',
  'Wahda.One',
  'LAST',
  'Mio Mundiale',
  'Aria',
  'Rehana.ca',
  'EMW',
  'PERABOYS',
  'NIKEHOUSEMAFIA',
  'DJ BABA',
  'Carlito',
  'Desert Lab2',
  'VIRALBOP',
  'HAMILTON JAZZ CLUB',
  'DNTFCKRND',
  'Rose of England Eau de Rose',
];

const PLATFORMS = [
  'Instagram',
  'Twitter/X',
  'TikTok',
  'YouTube',
  'Facebook',
  'Spotify',
  'SoundCloud',
  'LinkedIn',
];

const PLATFORM_COLORS: Record<string, string> = {
  Instagram: '#E1306C',
  'Twitter/X': '#1DA1F2',
  TikTok: '#69C9D0',
  YouTube: '#FF0000',
  Facebook: '#1877F2',
  Spotify: '#1DB954',
  SoundCloud: '#FF5500',
  LinkedIn: '#0A66C2',
};

const PLATFORM_ICONS: Record<string, string> = {
  Instagram: 'IG',
  'Twitter/X': 'TW',
  TikTok: 'TK',
  YouTube: 'YT',
  Facebook: 'FB',
  Spotify: 'SP',
  SoundCloud: 'SC',
  LinkedIn: 'LI',
};

const STATUS_COLORS: Record<string, string> = {
  scheduled: '#F5A623',
  published: '#7ED321',
  draft: '#888888',
  failed: '#D0021B',
};

const SAMPLE_CONTENT = [
  'New drop incoming',
  'Behind the scenes',
  'Link in bio',
  'Out now everywhere',
  'Collab alert',
  'Limited run available now',
  'Listen to the latest',
  'Exclusive preview',
];

function rand(n: number) {
  return Math.floor(Math.random() * n);
}

function generateMockData() {
  const data: any = {};
  FRANCHISES.forEach((f) => {
    const accts: any = {};
    PLATFORMS.forEach((p) => {
      if (Math.random() > 0.35) {
        const slug = f
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+/g, '_');
        accts[p] = {
          handle: '@' + slug,
          followers: rand(80000) + 500,
          active: Math.random() > 0.2,
        };
      }
    });
    const posts: any[] = [];
    const statuses = ['published', 'scheduled', 'draft', 'failed'];
    for (let i = 0; i < 8; i++) {
      const d = new Date();
      d.setDate(d.getDate() + rand(14) - 7);
      posts.push({
        id: f + '-' + i,
        platform: PLATFORMS[rand(PLATFORMS.length)],
        content: SAMPLE_CONTENT[rand(SAMPLE_CONTENT.length)],
        scheduledFor: d.toISOString(),
        status: statuses[rand(statuses.length)],
        likes: rand(5000),
        comments: rand(500),
      });
    }
    posts.sort(
      (a, b) =>
        new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
    );
    data[f] = {
      accounts: accts,
      posts,
      stats: {
        followers: rand(200000) + 1000,
        engagement: (Math.random() * 8 + 0.5).toFixed(2),
        postsThisWeek: rand(20),
        reach: rand(500000) + 5000,
      },
    };
  });
  return data;
}

const MOCK = generateMockData();

function Badge({
  color,
  children,
}: {
  color: string;
  children: React.ReactNode;
}) {
  return (
    <span
      style={{
        background: color + '18',
        color,
        fontSize: 9,
        letterSpacing: '0.2em',
        padding: '3px 8px',
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

export default function App() {
  const [franchise, setFranchise] = useState(FRANCHISES[0]);
  const [view, setView] = useState('overview');
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState<any>(() => {
    const d: any = {};
    FRANCHISES.forEach((f) => {
      d[f] = MOCK[f].posts.slice();
    });
    return d;
  });
  const [accounts, setAccounts] = useState<any>(() => {
    const d: any = {};
    FRANCHISES.forEach((f) => {
      d[f] = { ...MOCK[f].accounts };
    });
    return d;
  });
  const [form, setForm] = useState({
    platform: 'Instagram',
    content: '',
    date: '',
    time: '',
    status: 'draft',
  });
  const [newAcct, setNewAcct] = useState({
    platform: 'Instagram',
    handle: '',
    followers: '',
  });
  const [notif, setNotif] = useState<any>(null);

  const fps = posts[franchise] || [];
  const fas = accounts[franchise] || {};
  const stats = MOCK[franchise].stats;
  const filtered = FRANCHISES.filter((f) =>
    f.toLowerCase().includes(search.toLowerCase())
  );
  const totalFollowers = Object.values(fas).reduce(
    (s: number, a: any) => s + (a.followers || 0),
    0
  );
  const platformCount = Object.keys(fas).length;
  const scheduledCount = fps.filter(
    (p: any) => p.status === 'scheduled'
  ).length;
  const publishedCount = fps.filter(
    (p: any) => p.status === 'published'
  ).length;

  function notify(msg: string, type = 'ok') {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 2600);
  }

  function submitPost() {
    if (!form.content || !form.date || !form.time) {
      notify('Fill in all fields', 'err');
      return;
    }
    const p = {
      id: franchise + '-' + Date.now(),
      platform: form.platform,
      content: form.content,
      scheduledFor: new Date(form.date + 'T' + form.time).toISOString(),
      status: form.status,
      likes: 0,
      comments: 0,
    };
    setPosts((prev: any) => ({
      ...prev,
      [franchise]: [...(prev[franchise] || []), p].sort(
        (a: any, b: any) =>
          new Date(a.scheduledFor).getTime() -
          new Date(b.scheduledFor).getTime()
      ),
    }));
    setForm({
      platform: 'Instagram',
      content: '',
      date: '',
      time: '',
      status: 'draft',
    });
    notify('Post scheduled');
  }

  function deletePost(id: string) {
    setPosts((prev: any) => ({
      ...prev,
      [franchise]: prev[franchise].filter((x: any) => x.id !== id),
    }));
    notify('Post removed');
  }

  function setPostStatus(id: string, status: string) {
    setPosts((prev: any) => ({
      ...prev,
      [franchise]: prev[franchise].map((x: any) =>
        x.id === id ? { ...x, status } : x
      ),
    }));
  }

  function saveAccount() {
    if (!newAcct.handle) {
      notify('Enter a handle', 'err');
      return;
    }
    setAccounts((prev: any) => ({
      ...prev,
      [franchise]: {
        ...prev[franchise],
        [newAcct.platform]: {
          handle: newAcct.handle,
          followers: parseInt(newAcct.followers) || 0,
          active: true,
        },
      },
    }));
    setNewAcct({ platform: 'Instagram', handle: '', followers: '' });
    notify('Account saved');
  }

  function removeAccount(platform: string) {
    setAccounts((prev: any) => {
      const updated = { ...prev[franchise] };
      delete updated[platform];
      return { ...prev, [franchise]: updated };
    });
    notify('Account removed');
  }

  const S: any = {
    app: {
      fontFamily: "'Space Mono',monospace",
      background: '#0A0A0A',
      color: '#E8E8E0',
      minHeight: '100vh',
    },
    header: {
      borderBottom: '1px solid #1E1E1E',
      padding: '16px 28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: '#0A0A0A',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    },
    dropBtn: {
      background: '#141414',
      border: '1px solid #2A2A2A',
      color: '#E8E8E0',
      padding: '10px 16px',
      fontSize: 11,
      letterSpacing: '0.1em',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      fontFamily: 'inherit',
      minWidth: 240,
      justifyContent: 'space-between',
    },
    dropMenu: {
      position: 'absolute',
      top: '100%',
      right: 0,
      background: '#111',
      border: '1px solid #2A2A2A',
      width: 280,
      maxHeight: 400,
      overflowY: 'auto',
      zIndex: 100,
    },
    dropSearchInput: {
      width: '100%',
      background: '#0A0A0A',
      border: 'none',
      borderBottom: '1px solid #1E1E1E',
      color: '#E8E8E0',
      padding: '10px 14px',
      fontSize: 11,
      fontFamily: 'inherit',
      outline: 'none',
    },
    nav: {
      display: 'flex',
      borderBottom: '1px solid #1A1A1A',
      padding: '0 28px',
    },
    main: { padding: 28, maxWidth: 1400, margin: '0 auto' },
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
    grid4: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 12,
      marginBottom: 24,
    },
    card: { background: '#111', border: '1px solid #1E1E1E', padding: 20 },
    label: {
      fontSize: 9,
      letterSpacing: '0.3em',
      color: '#555',
      textTransform: 'uppercase',
      marginBottom: 6,
      display: 'block',
    },
    sectionTitle: {
      fontSize: 9,
      letterSpacing: '0.3em',
      color: '#444',
      textTransform: 'uppercase',
      marginBottom: 16,
      paddingBottom: 10,
      borderBottom: '1px solid #1A1A1A',
    },
    input: {
      background: '#0A0A0A',
      border: '1px solid #252525',
      color: '#E8E8E0',
      padding: '10px 14px',
      fontSize: 11,
      fontFamily: 'inherit',
      width: '100%',
      outline: 'none',
      display: 'block',
    },
    select: {
      background: '#0A0A0A',
      border: '1px solid #252525',
      color: '#E8E8E0',
      padding: '10px 14px',
      fontSize: 11,
      fontFamily: 'inherit',
      width: '100%',
      outline: 'none',
      display: 'block',
    },
    textarea: {
      background: '#0A0A0A',
      border: '1px solid #252525',
      color: '#E8E8E0',
      padding: '10px 14px',
      fontSize: 11,
      fontFamily: 'inherit',
      width: '100%',
      outline: 'none',
      resize: 'vertical',
      minHeight: 80,
      display: 'block',
    },
    btn: {
      background: '#E8E8E0',
      color: '#0A0A0A',
      border: 'none',
      padding: '11px 22px',
      fontSize: 10,
      letterSpacing: '0.2em',
      textTransform: 'uppercase',
      cursor: 'pointer',
      fontFamily: 'inherit',
      fontWeight: 'bold',
      width: '100%',
    },
    btnSmall: {
      background: 'transparent',
      color: '#D0021B',
      border: '1px solid #2A1010',
      padding: '4px 10px',
      fontSize: 9,
      cursor: 'pointer',
      fontFamily: 'inherit',
      letterSpacing: '0.1em',
    },
    btnStatus: (active: boolean, color: string) => ({
      background: active ? color + '18' : 'transparent',
      color: active ? color : '#444',
      border: '1px solid ' + (active ? color + '44' : '#222'),
      padding: '3px 8px',
      fontSize: 8,
      cursor: 'pointer',
      fontFamily: 'inherit',
      letterSpacing: '0.1em',
    }),
  };

  return (
    <div style={S.app} onClick={() => open && setOpen(false)}>
      <style>{`::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#111}::-webkit-scrollbar-thumb{background:#333}select option{background:#111;color:#E8E8E0}`}</style>

      {notif && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: notif.type === 'err' ? '#D0021B' : '#7ED321',
            color: '#fff',
            padding: '12px 20px',
            fontSize: 11,
            letterSpacing: '0.1em',
            zIndex: 999,
          }}
        >
          {notif.msg}
        </div>
      )}

      <div style={S.header}>
        <div>
          <span
            style={{
              fontSize: 10,
              letterSpacing: '0.3em',
              color: '#444',
              textTransform: 'uppercase',
              display: 'block',
            }}
          >
            Social Command
          </span>
          <span
            style={{ fontSize: 17, letterSpacing: '0.1em', fontWeight: 'bold' }}
          >
            FRANCHISE HQ
          </span>
        </div>
        <div
          style={{ position: 'relative' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button style={S.dropBtn} onClick={() => setOpen((o) => !o)}>
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 170,
              }}
            >
              {franchise}
            </span>
            <span style={{ color: '#444', fontSize: 10 }}>
              #{FRANCHISES.indexOf(franchise) + 1} / {FRANCHISES.length}
            </span>
          </button>
          {open && (
            <div style={S.dropMenu}>
              <input
                autoFocus
                placeholder="Search..."
                style={S.dropSearchInput}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {filtered.map((f) => (
                <div
                  key={f}
                  style={{
                    padding: '10px 14px',
                    fontSize: 11,
                    cursor: 'pointer',
                    background: franchise === f ? '#1C1C1C' : 'transparent',
                    color: franchise === f ? '#FFF' : '#999',
                    borderBottom: '1px solid #181818',
                  }}
                  onClick={() => {
                    setFranchise(f);
                    setOpen(false);
                    setSearch('');
                  }}
                >
                  {f}
                </div>
              ))}
              {filtered.length === 0 && (
                <div style={{ padding: 14, fontSize: 11, color: '#333' }}>
                  No results
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={S.nav}>
        {['overview', 'accounts', 'scheduler', 'activity'].map((v) => (
          <button
            key={v}
            style={{
              background: 'none',
              border: 'none',
              borderBottom:
                view === v ? '2px solid #E8E8E0' : '2px solid transparent',
              color: view === v ? '#E8E8E0' : '#444',
              padding: '14px 16px',
              fontSize: 10,
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            onClick={() => setView(v)}
          >
            {v}
          </button>
        ))}
      </div>

      <div style={S.main}>
        <div
          style={{
            fontSize: 30,
            fontWeight: 'bold',
            letterSpacing: '-0.02em',
            marginBottom: 4,
          }}
        >
          {franchise}
        </div>
        <div
          style={{
            fontSize: 10,
            color: '#444',
            letterSpacing: '0.25em',
            textTransform: 'uppercase',
            marginBottom: 24,
          }}
        >
          {platformCount} platforms ·{' '}
          {(totalFollowers as number).toLocaleString()} total followers
        </div>

        {view === 'overview' && (
          <>
            <div style={S.grid4}>
              {[
                {
                  label: 'Total Followers',
                  val: (totalFollowers as number).toLocaleString(),
                  sub: platformCount + ' platforms',
                },
                {
                  label: 'Engagement',
                  val: stats.engagement + '%',
                  sub: 'avg across platforms',
                },
                {
                  label: 'Posts This Week',
                  val: stats.postsThisWeek,
                  sub: scheduledCount + ' scheduled',
                },
                {
                  label: 'Est. Reach',
                  val: stats.reach.toLocaleString(),
                  sub: 'weekly impressions',
                },
              ].map((st) => (
                <div key={st.label} style={S.card}>
                  <span style={S.label}>{st.label}</span>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 'bold',
                      letterSpacing: '-0.02em',
                      margin: '6px 0 4px',
                    }}
                  >
                    {st.val}
                  </div>
                  <div style={{ fontSize: 10, color: '#444' }}>{st.sub}</div>
                </div>
              ))}
            </div>
            <div style={S.grid2}>
              <div style={S.card}>
                <div style={S.sectionTitle}>Platform Breakdown</div>
                {Object.keys(fas).length === 0 && (
                  <div style={{ color: '#333', fontSize: 11 }}>
                    No accounts linked
                  </div>
                )}
                {Object.entries(fas).map(([p, a]: any) => (
                  <div
                    key={p}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: '1px solid #181818',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <span
                        style={{
                          background: PLATFORM_COLORS[p],
                          color: '#fff',
                          fontSize: 9,
                          padding: '3px 6px',
                          fontWeight: 'bold',
                        }}
                      >
                        {PLATFORM_ICONS[p]}
                      </span>
                      <div>
                        <div style={{ fontSize: 12, color: '#CCC' }}>{p}</div>
                        <div style={{ fontSize: 10, color: '#444' }}>
                          {a.handle}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13 }}>
                        {a.followers.toLocaleString()}
                      </div>
                      <Badge color={a.active ? '#7ED321' : '#555'}>
                        {a.active ? 'active' : 'off'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
              <div style={S.card}>
                <div style={S.sectionTitle}>Recent Posts</div>
                {fps.length === 0 && (
                  <div style={{ color: '#333', fontSize: 11 }}>
                    No posts yet
                  </div>
                )}
                {fps.slice(0, 6).map((post: any) => (
                  <div
                    key={post.id}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: '12px 0',
                      borderBottom: '1px solid #181818',
                    }}
                  >
                    <div
                      style={{
                        width: 3,
                        background: PLATFORM_COLORS[post.platform] || '#555',
                        flexShrink: 0,
                        alignSelf: 'stretch',
                      }}
                    />
                    <div>
                      <div
                        style={{ fontSize: 12, color: '#CCC', marginBottom: 4 }}
                      >
                        {post.content}
                      </div>
                      <div style={{ fontSize: 10, color: '#444' }}>
                        {post.platform} ·{' '}
                        {new Date(post.scheduledFor).toLocaleDateString()} ·{' '}
                        <span style={{ color: STATUS_COLORS[post.status] }}>
                          {post.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {view === 'accounts' && (
          <div style={S.grid2}>
            <div style={S.card}>
              <div style={S.sectionTitle}>
                Linked Accounts ({Object.keys(fas).length})
              </div>
              {PLATFORMS.map((p) => {
                const a = fas[p];
                return (
                  <div
                    key={p}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: '1px solid #181818',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <span
                        style={{
                          background: a ? PLATFORM_COLORS[p] : '#1A1A1A',
                          color: '#fff',
                          fontSize: 9,
                          padding: '3px 6px',
                          fontWeight: 'bold',
                        }}
                      >
                        {PLATFORM_ICONS[p]}
                      </span>
                      <div>
                        <div
                          style={{
                            fontSize: 12,
                            color: a ? '#CCC' : '#2A2A2A',
                          }}
                        >
                          {p}
                        </div>
                        <div style={{ fontSize: 10, color: '#444' }}>
                          {a
                            ? a.handle + ' · ' + a.followers.toLocaleString()
                            : 'Not linked'}
                        </div>
                      </div>
                    </div>
                    {a && (
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          alignItems: 'center',
                        }}
                      >
                        <Badge color={PLATFORM_COLORS[p]}>
                          {a.active ? 'on' : 'off'}
                        </Badge>
                        <button
                          style={S.btnSmall}
                          onClick={() => removeAccount(p)}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={S.card}>
              <div style={S.sectionTitle}>Add / Update Account</div>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <span style={S.label}>Platform</span>
                  <select
                    style={S.select}
                    value={newAcct.platform}
                    onChange={(e) =>
                      setNewAcct((a) => ({ ...a, platform: e.target.value }))
                    }
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span style={S.label}>Handle</span>
                  <input
                    style={S.input}
                    placeholder="@handle"
                    value={newAcct.handle}
                    onChange={(e) =>
                      setNewAcct((a) => ({ ...a, handle: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <span style={S.label}>Follower Count</span>
                  <input
                    style={S.input}
                    type="number"
                    placeholder="0"
                    value={newAcct.followers}
                    onChange={(e) =>
                      setNewAcct((a) => ({ ...a, followers: e.target.value }))
                    }
                  />
                </div>
                <button style={S.btn} onClick={saveAccount}>
                  Save Account
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'scheduler' && (
          <div style={S.grid2}>
            <div style={S.card}>
              <div style={S.sectionTitle}>Schedule New Post</div>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <span style={S.label}>Platform</span>
                  <select
                    style={S.select}
                    value={form.platform}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, platform: e.target.value }))
                    }
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span style={S.label}>Content / Caption</span>
                  <textarea
                    style={S.textarea}
                    placeholder="Write your post..."
                    value={form.content}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, content: e.target.value }))
                    }
                  />
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 12,
                  }}
                >
                  <div>
                    <span style={S.label}>Date</span>
                    <input
                      style={S.input}
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, date: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <span style={S.label}>Time</span>
                    <input
                      style={S.input}
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, time: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <span style={S.label}>Status</span>
                  <select
                    style={S.select}
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value }))
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <button style={S.btn} onClick={submitPost}>
                  Submit Post
                </button>
              </div>
            </div>
            <div style={S.card}>
              <div style={S.sectionTitle}>Post Queue ({fps.length})</div>
              <div style={{ maxHeight: 520, overflowY: 'auto' }}>
                {fps.length === 0 && (
                  <div style={{ color: '#333', fontSize: 11 }}>
                    No posts in queue
                  </div>
                )}
                {fps.map((post: any) => (
                  <div
                    key={post.id}
                    style={{
                      padding: '14px 0',
                      borderBottom: '1px solid #181818',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div
                        style={{
                          width: 3,
                          background: PLATFORM_COLORS[post.platform] || '#555',
                          flexShrink: 0,
                          alignSelf: 'stretch',
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10,
                              color: PLATFORM_COLORS[post.platform] || '#888',
                            }}
                          >
                            {post.platform}
                          </span>
                          <Badge color={STATUS_COLORS[post.status]}>
                            {post.status}
                          </Badge>
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#CCC',
                            marginBottom: 4,
                          }}
                        >
                          {post.content}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: '#444',
                            marginBottom: 8,
                          }}
                        >
                          {new Date(post.scheduledFor).toLocaleString()}
                        </div>
                        <div
                          style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}
                        >
                          {['draft', 'scheduled', 'published'].map((st) => (
                            <button
                              key={st}
                              style={S.btnStatus(
                                post.status === st,
                                STATUS_COLORS[st]
                              )}
                              onClick={() => setPostStatus(post.id, st)}
                            >
                              {st}
                            </button>
                          ))}
                          <button
                            style={S.btnSmall}
                            onClick={() => deletePost(post.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'activity' && (
          <>
            <div style={S.grid4}>
              {[
                {
                  label: 'Scheduled',
                  val: scheduledCount,
                  color: STATUS_COLORS.scheduled,
                },
                {
                  label: 'Published',
                  val: publishedCount,
                  color: STATUS_COLORS.published,
                },
                {
                  label: 'Drafts',
                  val: fps.filter((p: any) => p.status === 'draft').length,
                  color: STATUS_COLORS.draft,
                },
                {
                  label: 'Failed',
                  val: fps.filter((p: any) => p.status === 'failed').length,
                  color: STATUS_COLORS.failed,
                },
              ].map((st) => (
                <div
                  key={st.label}
                  style={{ ...S.card, borderLeft: '3px solid ' + st.color }}
                >
                  <span style={S.label}>{st.label}</span>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 'bold',
                      color: st.color,
                      marginTop: 6,
                    }}
                  >
                    {st.val}
                  </div>
                </div>
              ))}
            </div>
            <div style={S.grid2}>
              <div style={S.card}>
                <div style={S.sectionTitle}>Platform Activity</div>
                {PLATFORMS.map((p) => {
                  const count = fps.filter((x: any) => x.platform === p).length;
                  const pct = fps.length ? (count / fps.length) * 100 : 0;
                  return (
                    <div key={p} style={{ marginBottom: 16 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <span style={{ fontSize: 11, color: '#AAA' }}>
                          <span
                            style={{
                              background: PLATFORM_COLORS[p],
                              color: '#fff',
                              fontSize: 8,
                              padding: '2px 5px',
                              marginRight: 6,
                              fontWeight: 'bold',
                            }}
                          >
                            {PLATFORM_ICONS[p]}
                          </span>
                          {p}
                        </span>
                        <span style={{ fontSize: 11, color: '#444' }}>
                          {count}
                        </span>
                      </div>
                      <div
                        style={{
                          height: 5,
                          background: '#1A1A1A',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: pct + '%',
                            background: PLATFORM_COLORS[p] || '#555',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={S.card}>
                <div style={S.sectionTitle}>Content Calendar</div>
                {(() => {
                  const now = new Date();
                  const upcoming = fps
                    .filter((p: any) => new Date(p.scheduledFor) >= now)
                    .slice(0, 8);
                  const past = fps
                    .filter((p: any) => new Date(p.scheduledFor) < now)
                    .slice(0, 4);
                  return (
                    <>
                      <span style={S.label}>Upcoming</span>
                      {upcoming.length === 0 && (
                        <div
                          style={{
                            color: '#333',
                            fontSize: 11,
                            marginBottom: 16,
                          }}
                        >
                          Nothing scheduled
                        </div>
                      )}
                      {upcoming.map((post: any) => {
                        const d = new Date(post.scheduledFor);
                        return (
                          <div
                            key={post.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 12,
                              padding: '10px 0',
                              borderBottom: '1px solid #181818',
                            }}
                          >
                            <div
                              style={{
                                width: 32,
                                textAlign: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <div style={{ fontSize: 15, fontWeight: 'bold' }}>
                                {d.getDate()}
                              </div>
                              <div style={{ fontSize: 8, color: '#444' }}>
                                {d.toLocaleString('default', {
                                  month: 'short',
                                })}
                              </div>
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 11, color: '#CCC' }}>
                                {post.content.slice(0, 38)}
                                {post.content.length > 38 ? '...' : ''}
                              </div>
                              <div
                                style={{
                                  fontSize: 9,
                                  color:
                                    PLATFORM_COLORS[post.platform] || '#555',
                                  marginTop: 2,
                                }}
                              >
                                {post.platform}
                              </div>
                            </div>
                            <Badge color={STATUS_COLORS[post.status]}>
                              {post.status}
                            </Badge>
                          </div>
                        );
                      })}
                      {past.length > 0 && (
                        <>
                          <span style={{ ...S.label, marginTop: 20 }}>
                            Recent
                          </span>
                          {past.map((post: any) => (
                            <div
                              key={post.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                padding: '8px 0',
                                borderBottom: '1px solid #181818',
                                opacity: 0.45,
                              }}
                            >
                              <div
                                style={{ flex: 1, fontSize: 11, color: '#888' }}
                              >
                                {post.content.slice(0, 48)}
                              </div>
                              <div style={{ fontSize: 9, color: '#444' }}>
                                {new Date(
                                  post.scheduledFor
                                ).toLocaleDateString()}
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
