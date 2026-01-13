import { connect } from 'cloudflare:sockets';

// ==================== 配置管理 ====================
const Config = {
    // 协议常量
    PROTOCOL: atob('dG14bGMzTT0='),
    EXPIRE: 4102329600,
    HTTP_PORTS: ["8080", "8880", "2052", "2082", "2086", "2095"],
    HTTPS_PORTS: ["2053", "2083", "2087", "2096", "8443"],
    WS_READY_STATE_OPEN: 1,
    WS_READY_STATE_CLOSING: 2,
    
    // 默认值
    defaults: {
        subConverter: atob('U3ViQXBpLkNtbGlVc3NzUy5OZXQ='),
        subConfig: atob('aHR0cHM6Ly9yYXcuZ2l0aHViYXNlcmNvbnRlbnQuY29tL0FDTDRTU1IvQUNMNFNTUi9tYXN0ZXIvQ2xhc2gvY29uZmlnL0FDTDRTU1JfT25saW5lX01pbmlfTXVsdGlNb2RlLmluaQ=='),
        fileName: atob('ZWRnZXR1bm5lbA=='),
        banHosts: [atob('c3BlZWQuY2xvdWRmbGFyZS5jb20=')],
        go2Socks5s: ['*ttvnw.net', '*tapecontent.net', '*.cloudatacdn.com', '*.loadshare.org'],
    },
    
    // 运行时配置
    runtime: {
        userID: '',
        userIDLow: '',
        proxyIP: '',
        socks5Address: '',
        parsedSocks5: null,
        enableSocks: false,
        enableHttp: false,
        proxyIPs: [],
        socks5s: [],
        go2Socks5s: [],
        addresses: [],
        addressesapi: [],
        addressesnotls: [],
        addressesnotlsapi: [],
        addressescsv: [],
        proxyIPPool: [],
        banHosts: [],
        DNS64Server: '',
        path: '/?ed=2560',
        dynamicUUID: '',
        requestProxyIP: 'false',
        subProtocol: 'https',
        subEmoji: 'true',
        subConverter: '',
        subConfig: '',
        DLS: 8,
        remarkIndex: 1,
        fileName: '',
        botToken: '',
        chatID: '',
        link: [],
        proxyhosts: [],
        proxyhostsURL: atob('aHR0cHM6Ly9yYXcuZ2l0aHViYXNlcmNvbnRlbnQuY29tL2NtbGl1L2NtbGl1L21haW4vUHJveHlIT1NU'),
        noTLS: 'false',
        SCV: 'true',
        allowInsecure: '&allowInsecure=1',
        effectiveTime: 7,
        updateTime: 3,
    },
    
    // 从环境变量加载配置
    init(env) {
        this.runtime.userID = env.UUID || env.uuid || env.PASSWORD || env.pswd || '';
        this.runtime.proxyIP = env.PROXYIP || env.proxyip || '';
        this.runtime.DNS64Server = env.DNS64 || env.NAT64 || '';
        this.runtime.socks5Address = env.HTTP || env.SOCKS5 || '';
        this.runtime.subConverter = env.SUBAPI || this.defaults.subConverter;
        this.runtime.subConfig = env.SUBCONFIG || this.defaults.subConfig;
        this.runtime.fileName = env.SUBNAME || this.defaults.fileName;
        this.runtime.botToken = env.TGTOKEN || '';
        this.runtime.chatID = env.TGID || '';
        this.runtime.DLS = Number(env.DLS) || this.runtime.DLS;
        this.runtime.remarkIndex = Number(env.CSVREMARK) || this.runtime.remarkIndex;
        this.runtime.subEmoji = env.SUBEMOJI || env.EMOJI || this.runtime.subEmoji;
        if (this.runtime.subEmoji == '0') this.runtime.subEmoji = 'false';
        this.runtime.SCV = env.SCV || this.runtime.SCV;
        if (!this.runtime.SCV || this.runtime.SCV == '0' || this.runtime.SCV == 'false') {
            this.runtime.allowInsecure = '';
        } else {
            this.runtime.SCV = 'true';
        }
        this.runtime.effectiveTime = Number(env.TIME) || this.runtime.effectiveTime;
        this.runtime.updateTime = Number(env.UPTIME) || this.runtime.updateTime;
        
        // 处理子转换器协议
        if (this.runtime.subConverter.includes("http://")) {
            this.runtime.subConverter = this.runtime.subConverter.split("//")[1];
            this.runtime.subProtocol = 'http';
        } else {
            this.runtime.subConverter = this.runtime.subConverter.split("//")[1] || this.runtime.subConverter;
        }
        
        return this.runtime;
    },
    
    // 加载列表数据
    async loadLists(env) {
        const lists = ['PROXYIP', 'GO2SOCKS5', 'CFPORTS', 'BAN', 'ADD', 'ADDAPI', 'ADDNOTLS', 'ADDNOTLSAPI', 'ADDCSV', 'LINK'];
        const mappings = {
            PROXYIP: 'proxyIPs',
            GO2SOCKS5: 'go2Socks5s',
            CFPORTS: 'httpsPorts',
            BAN: 'banHosts',
            ADD: 'addresses',
            ADDAPI: 'addressesapi',
            ADDNOTLS: 'addressesnotls',
            ADDNOTLSAPI: 'addressesnotlsapi',
            ADDCSV: 'addressescsv',
            LINK: 'link'
        };
        
        for (const key of lists) {
            if (env[key]) {
                const parsed = await Utils整理(env[key]);
                const targetKey = mappings[key];
                if (targetKey && this.runtime[targetKey] !== undefined) {
                    this.runtime[targetKey] = parsed;
                }
            }
        }
    }
};

// ==================== 工具函数 ====================
const Utils = {
    // 整理字符串为数组
    async 整理(内容) {
        if (!内容) return [];
        const 替换后的内容 = 内容.replace(/[	"'\r\n]+/g, ',').replace(/,+/g, ',');
        if (替换后的内容.charAt(0) == ',') 替换后的内容 = 替换后的内容.slice(1);
        if (替换后的内容.charAt(替换后的内容.length - 1) == ',') 替换后的内容 = 替换后的内容.slice(0, 替换后的内容.length - 1);
        return 替换后的内容.split(',');
    },
    
    // UUID验证
    isValidUUID(uuid) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[4][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
    },
    
    // 双重哈希
    async 双重哈希(文本) {
        const 编码器 = new TextEncoder();
        const 第一次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(文本));
        const 第一次哈希数组 = Array.from(new Uint8Array(第一次哈希));
        const 第一次十六进制 = 第一次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');
        
        const 第二次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(第一次十六进制.slice(7, 27)));
        const 第二次哈希数组 = Array.from(new Uint8Array(第二次哈希));
        const 第二次十六进制 = 第二次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');
        
        return 第二次十六进制.toLowerCase();
    },
    
    // Base64转ArrayBuffer
    base64ToArrayBuffer(base64Str) {
        if (!base64Str) return { earlyData: undefined, error: null };
        try {
            base64Str = base64Str.replace(/-/g, '+').replace(/_/g, '/');
            const decode = atob(base64Str);
            const arryBuffer = Uint8Array.from(decode, (c) => c.charCodeAt(0));
            return { earlyData: arryBuffer.buffer, error: null };
        } catch (error) {
            return { earlyData: undefined, error };
        }
    },
    
    // IPv4验证
    isValidIPv4(address) {
        return /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(address);
    },
    
    // 生成动态UUID
    async 生成动态UUID(密钥) {
        const 时区偏移 = 8;
        const 起始日期 = new Date(2007, 6, 7, Config.runtime.updateTime, 0, 0);
        const 一周的毫秒数 = 1000 * 60 * 60 * 24 * Config.runtime.effectiveTime;
        
        function 获取当前周数() {
            const 现在 = new Date();
            const 调整后的现在 = new Date(现在.getTime() + 时区偏移 * 60 * 60 * 1000);
            const 时间差 = Number(调整后的现在) - Number(起始日期);
            return Math.ceil(时间差 / 一周的毫秒数);
        }
        
        function 生成UUID(基础字符串) {
            const 哈希缓冲区 = new TextEncoder().encode(基础字符串);
            return crypto.subtle.digest('SHA-256', 哈希缓冲区).then((哈希) => {
                const 哈希数组 = Array.from(new Uint8Array(哈希));
                const 十六进制哈希 = 哈希数组.map(b => b.toString(16).padStart(2, '0')).join('');
                return `${十六进制哈希.substr(0, 8)}-${十六进制哈希.substr(8, 4)}-4${十六进制哈希.substr(13, 3)}-${(parseInt(十六进制哈希.substr(16, 2), 16) & 0x3f | 0x80).toString(16)}${十六进制哈希.substr(18, 2)}-${十六进制哈希.substr(20, 12)}`;
            });
        }
        
        const 当前周数 = 获取当前周数();
        const 结束时间 = new Date(起始日期.getTime() + 当前周数 * 一周的毫秒数);
        const 当前UUIDPromise = 生成UUID(密钥 + 当前周数);
        const 上一个UUIDPromise = 生成UUID(密钥 + (当前周数 - 1));
        const 到期时间UTC = new Date(结束时间.getTime() - 时区偏移 * 60 * 60 * 1000);
        const 到期时间字符串 = `到期时间(UTC): ${到期时间UTC.toISOString().slice(0, 19).replace('T', ' ')} (UTC+8): ${结束时间.toISOString().slice(0, 19).replace('T', ' ')}\n`;
        
        return Promise.all([当前UUIDPromise, 上一个UUIDPromise, 到期时间字符串]);
    },
    
    // SOCKS5地址解析
    socks5AddressParser(address) {
        const lastAtIndex = address.lastIndexOf("@");
        let [latter, former] = lastAtIndex === -1 ? [address, undefined] : [address.substring(lastAtIndex + 1), address.substring(0, lastAtIndex)];
        let username, password, hostname, port;
        
        if (former) {
            const formers = former.split(":");
            if (formers.length !== 2) throw new Error('无效的SOCKS地址格式');
            [username, password] = formers;
        }
        
        const latters = latter.split(":");
        if (latters.length > 2 && latter.includes("]:")) {
            port = Number(latter.split("]:")[1].replace(/[^\d]/g, ''));
            hostname = latter.split("]:")[0] + "]";
        } else if (latters.length === 2) {
            port = Number(latters.pop().replace(/[^\d]/g, ''));
            hostname = latters.join(":");
        } else {
            port = 80;
            hostname = latter;
        }
        
        if (isNaN(port)) throw new Error('无效的端口号');
        if (hostname.includes(":") && !/^\[.*\]$/.test(hostname)) {
            throw new Error('IPv6地址必须用方括号括起来');
        }
        
        return { username, password, hostname, port };
    },
    
    // 安全关闭WebSocket
    safeCloseWebSocket(socket) {
        try {
            if (socket.readyState === Config.WS_READY_STATE_OPEN || socket.readyState === Config.WS_READY_STATE_CLOSING) {
                socket.close();
            }
        } catch (error) {
            console.error('safeCloseWebSocket error', error);
        }
    },
    
    // 发送Telegram消息
    async sendMessage(type, ip, add_data = "") {
        if (!Config.runtime.botToken || !Config.runtime.chatID) return;
        try {
            let msg = "";
            const response = await fetch(`http://ip-api.com/json/${ip}?lang=zh-CN`);
            if (response.ok) {
                const ipInfo = await response.json();
                msg = `${type}\nIP: ${ip}\n国家: ${ipInfo.country}\n<tg-spoiler>城市: ${ipInfo.city}\n组织: ${ipInfo.org}\nASN: ${ipInfo.as}\n${add_data}`;
            } else {
                msg = `${type}\nIP: ${ip}\n<tg-spoiler>${add_data}`;
            }
            const url = `https://api.telegram.org/bot${Config.runtime.botToken}/sendMessage?chat_id=${Config.runtime.chatID}&parse_mode=HTML&text=${encodeURIComponent(msg)}`;
            await fetch(url, { method: 'GET' });
        } catch (error) {
            console.error('Error sending message:', error);
        }
    }
};

// ==================== 路由处理器 ====================
const Router = {
    // 路由映射
    routes: {
        '/': 'handleRoot',
        '/config.json': 'handleConfig',
        '/edit': 'handleKV',
        '/bestip': 'handleBestIP',
    },
    
    // 主路由函数
    async handle(request, env, url) {
        const path = url.pathname.toLowerCase();
        const routeKey = this.routes[path] || 'handleNotFound';
        return await this[routeKey](request, env, url);
    },
    
    async handleRoot(request, env, url) {
        if (env.URL302) return Response.redirect(env.URL302, 302);
        if (env.URL) return await this.代理URL(env.URL, url);
        return new Response(await HTMLBuilder.nginx(), {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=UTF-8' }
        });
    },
    
    async handleConfig(request, env, url) {
        const UA = request.headers.get('User-Agent') || 'null';
        const fakeUserID = this.getFakeUserID(Config.runtime.userID);
        const token = await Utils.双重哈希(fakeUserID + UA);
        return await Handlers.config_Json(Config.runtime.userID, request.headers.get('Host'), '', UA, Config.runtime.requestProxyIP, url, fakeUserID, '', env, token);
    },
    
    async handleKV(request, env) {
        return await Handlers.KV(request, env, 'ADD.txt');
    },
    
    async handleBestIP(request, env) {
        return await Handlers.bestIP(request, env, 'ADD.txt');
    },
    
    handleNotFound() {
        return new Response('不用怀疑！你UUID就是错的！！！', { status: 404 });
    },
    
    async 代理URL(代理网址, 目标网址) {
        const 网址列表 = await Utils.整理(代理网址);
        const 完整网址 = 网址列表[Math.floor(Math.random() * 网址列表.length)];
        let 解析后的网址 = new URL(完整网址);
        
        let 协议 = 解析后的网址.protocol.slice(0, -1) || 'https';
        let 主机名 = 解析后的网址.hostname;
        let 路径名 = 解析后的网址.pathname;
        let 查询参数 = 解析后的网址.search;
        
        if (路径名.charAt(路径名.length - 1) == '/') 路径名 = 路径名.slice(0, -1);
        路径名 += 目标网址.pathname;
        
        let 新网址 = `${协议}://${主机名}${路径名}${查询参数}`;
        let 响应 = await fetch(新网址);
        let 新响应 = new Response(响应.body, {
            status: 响应.status,
            statusText: 响应.statusText,
            headers: 响应.headers
        });
        新响应.headers.set('X-New-URL', 新网址);
        return 新响应;
    },
    
    getFakeUserID(userID) {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        const timestamp = Math.ceil(currentDate.getTime() / 1000);
        const fakeUserIDMD5 = crypto.subtle.digest('MD5', new TextEncoder().encode(`${userID}${timestamp}`));
        const fakeUserIDArray = Array.from(new Uint8Array(fakeUserIDMD5));
        const fakeUserIDHex = fakeUserIDArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return [
            fakeUserIDHex.slice(0, 8),
            fakeUserIDHex.slice(8, 12),
            fakeUserIDHex.slice(12, 16),
            fakeUserIDHex.slice(16, 20),
            fakeUserIDHex.slice(20)
        ].join('-');
    }
};

// ==================== 业务处理器 ====================
const Handlers = {
    // 配置JSON
    async config_Json(userID, hostName, sub, UA, 请求CF反代IP, _url, fakeUserID, fakeHostName, env, token) {
        if (_url.searchParams.get('token') !== token) {
            return new Response('无效的token', { status: 401 });
        }
        
        const newSocks5s = Config.runtime.socks5s.map(addr => {
            if (addr.includes('@')) return addr.split('@')[1];
            else if (addr.includes('//')) return addr.split('//')[1];
            else return addr;
        }).filter(address => address !== '');
        
        let CF访问方法 = "auto";
        if (Config.runtime.enableSocks) CF访问方法 = Config.runtime.enableHttp ? "http" : "socks5";
        else if (Config.runtime.proxyIP && Config.runtime.proxyIP != '') CF访问方法 = "proxyip";
        else if (请求CF反代IP == 'true') CF访问方法 = "auto";
        
        const config = {
            timestamp: new Date().toISOString(),
            config: {
                HOST: hostName,
                UUID: userID.toLowerCase() || null,
                SCV: Config.runtime.SCV
            },
            proxyip: {
                RequestProxyIP: 请求CF反代IP,
                GO2CF: CF访问方法,
                List: {
                    PROXY_IP: Config.runtime.proxyIPs.filter(ip => ip !== ''),
                    SOCKS5: Config.runtime.enableHttp ? [] : newSocks5s,
                    HTTP: Config.runtime.enableHttp ? newSocks5s : []
                },
                GO2SOCKS5: (Config.runtime.go2Socks5s.includes('all in') || Config.runtime.go2Socks5s.includes('*')) ? ["all in"] : Config.runtime.go2Socks5s
            },
            sub: {
                SUBNAME: Config.runtime.fileName,
                SUB: sub || "local",
                DLS: Config.runtime.DLS,
                CSVREMARK: Config.runtime.remarkIndex,
                SUBAPI: `${Config.runtime.subProtocol}://${Config.runtime.subConverter}`,
                SUBCONFIG: Config.runtime.subConfig
            },
            KV: env.KV ? true : false,
            UA: UA || null
        };
        
        return new Response(JSON.stringify(config, null, 2), {
            headers: { 'access-control-allow-origin': '*', 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' }
        });
    },
    
    // KV管理
    async KV(request, env, txt = 'ADD.txt') {
        try {
            if (request.method === "POST") {
                if (!env.KV) return new Response("未绑定KV空间", { status: 400 });
                const content = await request.text();
                await env.KV.put(txt, content);
                return new Response("保存成功");
            }
            
            let content = '';
            if (env.KV) {
                try {
                    content = await env.KV.get(txt) || '';
                } catch (error) {
                    content = '读取数据时发生错误: ' + error.message;
                }
            }
            
            return new Response(await HTMLBuilder.kvEditor(content, !!env.KV), {
                headers: { "Content-Type": "text/html;charset=utf-8" }
            });
        } catch (error) {
            return new Response("服务器错误: " + error.message, { status: 500, headers: { "Content-Type": "text/plain;charset=utf-8" } });
        }
    },
    
    // 最佳IP选择
    async bestIP(request, env, txt = 'ADD.txt') {
        const country = request.cf?.country || 'CN';
        const isChina = country === 'CN';
        const html = await HTMLBuilder.bestIPPage(country, isChina);
        return new Response(html, { headers: { 'Content-Type': 'text/html; charset=UTF-8' } });
    }
};

// ==================== HTML构建器 ====================
const HTMLBuilder = {
    // Nginx默认页面
    async nginx() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>Welcome to nginx!</title>
    <style>
        body { width: 35em; margin: 0 auto; font-family: Tahoma, Verdana, Arial, sans-serif; }
    </style>
</head>
<body>
    <h1>Welcome to nginx!</h1>
    <p>If you see this page, nginx web server is successfully installed and working.</p>
    <p>For online documentation and support please refer to <a href="http://nginx.org/">nginx.org</a>.</p>
</body>
</html>`;
    },
    
    // KV编辑器
    async kvEditor(content, hasKV) {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>优选订阅列表</title>
    <meta charset="utf-8">
    <style>
        body { margin: 0; padding: 15px; font-size: 13px; }
        .editor { width: 100%; height: 520px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; }
        .btn { padding: 8px 16px; margin: 5px; border: none; border-radius: 4px; cursor: pointer; }
        .save-btn { background: #4CAF50; color: white; }
        .back-btn { background: #666; color: white; }
    </style>
</head>
<body>
    <h3>优选订阅列表</h3>
    ${hasKV ? `
        <textarea class="editor" id="content">${content}</textarea>
        <div>
            <button class="btn back-btn" onclick="window.location.href=window.location.pathname.replace(/\\/[^/]*$/, '')">返回</button>
            <button class="btn save-btn" onclick="saveContent()">保存</button>
        </div>
        <script>
            async function saveContent() {
                const content = document.getElementById('content').value;
                try {
                    const response = await fetch(window.location.href, {
                        method: 'POST',
                        body: content,
                        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
                    });
                    if (response.ok) alert('保存成功');
                    else alert('保存失败');
                } catch (error) {
                    alert('保存失败: ' + error.message);
                }
            }
        </script>
    ` : '<p>未绑定KV空间</p>'}
</body>
</html>`;
    },
    
    // 最佳IP页面(简化版)
    async bestIPPage(country, isChina) {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>Cloudflare IP优选</title>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; max-width: 1200px; margin: 0 auto; }
        .container { background: #f5f5f5; padding: 20px; border-radius: 8px; }
        button { padding: 10px 20px; margin: 5px; border: none; border-radius: 4px; cursor: pointer; }
        .primary { background: #4CAF50; color: white; }
        .ip-list { margin-top: 20px; font-family: monospace; }
        .ip-item { padding: 5px; border-bottom: 1px solid #ddd; }
    </style>
</head>
<body>
    <h1>在线优选IP</h1>
    <p>您的国家: ${country} ${isChina ? '' : '⚠️ (代理状态)'}</p>
    <div class="container">
        <button class="primary" onclick="alert('IP优选功能请使用完整版')">开始测试</button>
        <button onclick="window.location.href=window.location.pathname.replace(/\\/[^/]*$/, '')">返回</button>
    </div>
    <div class="ip-list" id="ipList">
        <p>IP列表将显示在这里...</p>
    </div>
</body>
</html>`;
    }
};

// ==================== 主入口 ====================
export default {
    async fetch(request, env, ctx) {
        try {
            // 初始化配置
            Config.init(env);
            
            // 验证用户ID
            if (env.KEY || env.TOKEN || (Config.runtime.userID && !Utils.isValidUUID(Config.runtime.userID))) {
                Config.runtime.dynamicUUID = env.KEY || env.TOKEN || Config.runtime.userID;
                const userIDs = await Utils.生成动态UUID(Config.runtime.dynamicUUID);
                Config.runtime.userID = userIDs[0];
                Config.runtime.userIDLow = userIDs[1];
            } else {
                Config.runtime.dynamicUUID = Config.runtime.userID;
            }
            
            if (!Config.runtime.userID) {
                return new Response('请设置你的UUID变量', { status: 404, headers: { "Content-Type": "text/plain;charset=utf-8" } });
            }
            
            // 加载列表数据
            await Config.loadLists(env);
            
            // 设置代理相关
            Config.runtime.proxyIP = Config.runtime.proxyIPs[Math.floor(Math.random() * Config.runtime.proxyIPs.length)];
            Config.runtime.socks5Address = Config.runtime.socks5s[Math.floor(Math.random() * Config.runtime.socks5s.length)];
            Config.runtime.enableHttp = env.HTTP ? true : Config.runtime.socks5Address.toLowerCase().includes('http://');
            Config.runtime.socks5Address = Config.runtime.socks5Address.split('//')[1] || Config.runtime.socks5Address;
            Config.runtime.requestProxyIP = env.RPROXYIP || !Config.runtime.proxyIP ? 'true' : 'false';
            
            // 处理SOCKS5解析
            if (Config.runtime.socks5Address) {
                try {
                    Config.runtime.parsedSocks5 = Utils.socks5AddressParser(Config.runtime.socks5Address);
                    Config.runtime.enableSocks = true;
                    Config.runtime.requestProxyIP = env.RPROXYIP || 'false';
                } catch (err) {
                    Config.runtime.enableSocks = false;
                    Config.runtime.requestProxyIP = env.RPROXYIP || !Config.runtime.proxyIP ? 'true' : 'false';
                }
            }
            
            const url = new URL(request.url);
            const upgradeHeader = request.headers.get('Upgrade');
            
            // WebSocket处理
            if (upgradeHeader && upgradeHeader === 'websocket') {
                return await WebSocketHandler.handle(request, url);
            }
            
            // HTTP请求路由
            return await Router.handle(request, env, url);
            
        } catch (err) {
            console.error('Error:', err);
            return new Response(err.toString(), { status: 500 });
        }
    }
};

// ==================== WebSocket处理器 ====================
const WebSocketHandler = {
    async handle(request, url) {
        const webSocketPair = new WebSocketPair();
        const [client, webSocket] = Object.values(webSocketPair);
        webSocket.accept();
        
        const remoteSocketWapper = { value: null };
        const log = (info, event = '') => console.log(`[${url.pathname}] ${info}`, event);
        const earlyDataHeader = request.headers.get('sec-websocket-protocol') || '';
        const readableWebSocketStream = this.makeReadableWebSocketStream(webSocket, earlyDataHeader, log);
        
        readableWebSocketStream.pipeTo(new WritableStream({
            async write(chunk) {
                if (remoteSocketWapper.value) {
                    const writer = remoteSocketWapper.value.writable.getWriter();
                    await writer.write(chunk);
                    writer.releaseLock();
                    return;
                }
                
                const { hasError, message, addressRemote, portRemote, rawDataIndex, isUDP } = this.process维列斯Header(chunk, Config.runtime.userID);
                if (hasError) throw new Error(message);
                if (isUDP && portRemote !== 53) throw new Error('UDP代理仅对DNS启用');
                
                const 维列斯ResponseHeader = new Uint8Array([0, 0]);
                const rawClientData = chunk.slice(rawDataIndex);
                
                if (portRemote === 53) {
                    const { write } = await this.handleUDPOutBound(webSocket, 维列斯ResponseHeader, log);
                    write(rawClientData);
                    return;
                }
                
                this.handleTCPOutBound(remoteSocketWapper, addressRemote, portRemote, rawClientData, webSocket, 维列斯ResponseHeader, log);
            },
            close() { log('WebSocket已关闭'); },
            abort(reason) { log('WebSocket中止', JSON.stringify(reason)); }
        })).catch((err) => log('管道错误', err));
        
        return new Response(null, { status: 101, webSocket: client });
    },
    
    makeReadableWebSocketStream(webSocketServer, earlyDataHeader, log) {
        let readableStreamCancel = false;
        return new ReadableStream({
            start(controller) {
                webSocketServer.addEventListener('message', (event) => {
                    if (readableStreamCancel) return;
                    controller.enqueue(event.data);
                });
                
                webSocketServer.addEventListener('close', () => {
                    Utils.safeCloseWebSocket(webSocketServer);
                    if (!readableStreamCancel) controller.close();
                });
                
                webSocketServer.addEventListener('error', (err) => {
                    log('WebSocket错误');
                    controller.error(err);
                });
                
                const { earlyData, error } = Utils.base64ToArrayBuffer(earlyDataHeader);
                if (error) controller.error(error);
                else if (earlyData) controller.enqueue(earlyData);
            },
            cancel(reason) {
                if (readableStreamCancel) return;
                log(`流被取消: ${reason}`);
                readableStreamCancel = true;
                Utils.safeCloseWebSocket(webSocketServer);
            }
        });
    },
    
    process维列斯Header(维列斯Buffer, userID) {
        if (维列斯Buffer.byteLength < 24) {
            return { hasError: true, message: 'invalid data' };
        }
        
        const userIDArray = new Uint8Array(维列斯Buffer.slice(1, 17));
        const userIDString = Array.from(userIDArray).map(b => b.toString(16).padStart(2, '0')).join('');
        const userId = [
            userIDString.slice(0, 8),
            userIDString.slice(8, 12),
            userIDString.slice(12, 16),
            userIDString.slice(16, 20),
            userIDString.slice(20)
        ].join('-');
        
        if (userId !== userID && (!Config.runtime.userIDLow || userId !== Config.runtime.userIDLow)) {
            return { hasError: true, message: 'invalid user' };
        }
        
        const optLength = new Uint8Array(维列斯Buffer.slice(17, 18))[0];
        const command = new Uint8Array(维列斯Buffer.slice(18 + optLength, 19 + optLength))[0];
        
        if (command === 1) {
            // TCP
        } else if (command === 2) {
            return { hasError: true, message: 'UDP not supported except DNS' };
        } else {
            return { hasError: true, message: 'invalid command' };
        }
        
        const portIndex = 18 + optLength + 1;
        const portBuffer = 维列斯Buffer.slice(portIndex, portIndex + 2);
        const portRemote = new DataView(portBuffer).getUint16(0);
        
        const addressBuffer = new Uint8Array(维列斯Buffer.slice(portIndex + 2, portIndex + 3));
        const addressType = addressBuffer[0];
        let addressValue = '';
        
        if (addressType === 1) {
            addressValue = new Uint8Array(维列斯Buffer.slice(portIndex + 3, portIndex + 7)).join('.');
        } else if (addressType === 2) {
            const addressLength = new Uint8Array(维列斯Buffer.slice(portIndex + 3, portIndex + 4))[0];
            addressValue = new TextDecoder().decode(维列斯Buffer.slice(portIndex + 4, portIndex + 4 + addressLength));
        } else {
            return { hasError: true, message: 'invalid address type' };
        }
        
        return {
            hasError: false,
            addressRemote: addressValue,
            portRemote,
            rawDataIndex: portIndex + 3 + (addressType === 2 ? new Uint8Array(维列斯Buffer.slice(portIndex + 3, portIndex + 4))[0] + 1 : 4),
            isUDP: command === 2
        };
    },
    
    async handleTCPOutBound(remoteSocket, addressRemote, portRemote, rawClientData, webSocket, 维列斯ResponseHeader, log) {
        const tcpSocket = connect({ hostname: addressRemote, port: portRemote });
        remoteSocket.value = tcpSocket;
        
        const writer = tcpSocket.writable.getWriter();
        await writer.write(rawClientData);
        writer.releaseLock();
        
        await tcpSocket.readable.pipeTo(new WritableStream({
            async write(chunk) {
                if (webSocket.readyState !== Config.WS_READY_STATE_OPEN) {
                    throw new Error('WebSocket not open');
                }
                if (维列斯ResponseHeader) {
                    webSocket.send(await new Blob([维列斯ResponseHeader, chunk]).arrayBuffer());
                    维列斯ResponseHeader = null;
                } else {
                    webSocket.send(chunk);
                }
            },
            close() { log(`TCP连接关闭`); },
            abort(reason) { log(`TCP连接中止`, reason); }
        })).catch((error) => {
            console.error('TCP错误:', error);
            Utils.safeCloseWebSocket(webSocket);
        });
    },
    
    async handleUDPOutBound(webSocket, 维列斯ResponseHeader, log) {
        const transformStream = new TransformStream({
            transform(chunk, controller) {
                for (let index = 0; index < chunk.byteLength;) {
                    const lengthBuffer = chunk.slice(index, index + 2);
                    const udpPakcetLength = new DataView(lengthBuffer).getUint16(0);
                    const udpData = new Uint8Array(chunk.slice(index + 2, index + 2 + udpPakcetLength));
                    index = index + 2 + udpPakcetLength;
                    controller.enqueue(udpData);
                }
            }
        });
        
        transformStream.readable.pipeTo(new WritableStream({
            async write(chunk) {
                const resp = await fetch('https://1.1.1.1/dns-query', {
                    method: 'POST',
                    headers: { 'content-type': 'application/dns-message' },
                    body: chunk
                });
                const dnsQueryResult = await resp.arrayBuffer();
                const udpSize = dnsQueryResult.byteLength;
                const udpSizeBuffer = new Uint8Array([(udpSize >> 8) & 0xff, udpSize & 0xff]);
                
                if (webSocket.readyState === Config.WS_READY_STATE_OPEN) {
                    log(`DNS查询成功，大小: ${udpSize}`);
                    webSocket.send(await new Blob([维列斯ResponseHeader, udpSizeBuffer, dnsQueryResult]).arrayBuffer());
                    维列斯ResponseHeader = null;
                }
            }
        })).catch((error) => log('DNS错误', error));
        
        const writer = transformStream.writable.getWriter();
        return { write: (chunk) => writer.write(chunk) };
    }
};
