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
                const parsed = await Utils.整理(env[key]);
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
        let path = url.pathname.toLowerCase();
        const userID = Config.runtime.userID.toLowerCase();
        const dynamicUUID = Config.runtime.dynamicUUID ? Config.runtime.dynamicUUID.toLowerCase() : '';
        
        // 处理路径中的特殊参数
        this.processPathParameters(path);
        
        // 检查是否为 UUID 前缀路径
        if (path.startsWith(`/${userID}/`) || (dynamicUUID && path.startsWith(`/${dynamicUUID}/`))) {
            const subPath = path.substring(path.indexOf('/', 1));
            const routeKey = this.routes[subPath] || 'handleNotFound';
            return await this[routeKey](request, env, url);
        }
        
        // 检查是否为 UUID 根路径
        if (path === `/${userID}` || (dynamicUUID && path === `/${dynamicUUID}`)) {
            return await this.handleRoot(request, env, url);
        }
        
        // 检查普通路径
        const routeKey = this.routes[path] || 'handleNotFound';
        return await this[routeKey](request, env, url);
    },
    
    // 处理路径中的特殊参数
    processPathParameters(path) {
        if (/\/socks5=/i.test(path)) {
            Config.runtime.socks5Address = path.split('5=')[1];
        } else if (/\/socks:\/\//i.test(path) || /\/socks5:\/\//i.test(path) || /\/http:\/\//i.test(path)) {
            Config.runtime.enableHttp = path.includes('http://');
            Config.runtime.socks5Address = path.split('://')[1].split('#')[0];
        }
        
        if (/\/proxyip=/i.test(path)) {
            Config.runtime.proxyIP = path.toLowerCase().split('/proxyip=')[1];
        } else if (/\/proxyip\./i.test(path)) {
            Config.runtime.proxyIP = `proxyip.${path.toLowerCase().split("/proxyip.")[1]}`;
        } else if (/\/pyip=/i.test(path)) {
            Config.runtime.proxyIP = path.toLowerCase().split('/pyip=')[1];
        }
    },
    
    async handleRoot(request, env, url) {
        // 发送 Telegram 通知（如果配置了）
        const UA = request.headers.get('User-Agent') || '';
        if (Config.runtime.botToken && Config.runtime.chatID) {
            await Utils.sendMessage(
                `#获取订阅 ${Config.runtime.fileName}`,
                request.headers.get('CF-Connecting-IP') || '',
                `UA: ${UA}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`
            );
        }
        
        if (env.URL302) return Response.redirect(env.URL302, 302);
        if (env.URL) return await this.代理URL(env.URL, url);
        
        // 生成 token 并返回完整配置页面
        const fakeUserID = this.getFakeUserID(Config.runtime.userID);
        const token = await Utils.双重哈希(fakeUserID + UA);
        return new Response(await HTMLBuilder.configHtml(token, env.PROXYHOST || ''), {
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
                UUID: userID ? userID.toLowerCase() : null,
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
    // 完整配置页面
    async configHtml(token, proxyhost = '') {
        return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title id="pageTitle">配置页面</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #f4f7f9;
            --header-bg: #ffffff;
            --card-bg: #ffffff;
            --primary-color: #4a90e2;
            --primary-hover: #357abd;
            --secondary-color: #50e3c2;
            --text-color: #333333;
            --text-light: #666666;
            --border-color: #e0e6ed;
            --shadow-color: rgba(0, 0, 0, 0.08);
            --font-family: 'Noto Sans SC', sans-serif;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: var(--font-family); background-color: var(--bg-color); color: var(--text-color); line-height: 1.7; }
        .container { max-width: 1200px; margin: 0 auto; padding: 24px; }
        .header { position: relative; text-align: center; margin-bottom: 32px; padding: 32px; background-color: var(--header-bg); border-radius: 16px; box-shadow: 0 4px 12px var(--shadow-color); }
        .header h1 { font-size: 2.5rem; font-weight: 700; color: var(--primary-color); margin-bottom: 8px; }
        .header p { font-size: 1.1rem; color: var(--text-light); }
        .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; color: var(--text-light); }
        .spinner { width: 40px; height: 40px; border: 4px solid rgba(0, 0, 0, 0.1); border-top-color: var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 16px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .content { display: none; grid-template-columns: 1fr; gap: 32px; }
        .section { background: var(--card-bg); border-radius: 16px; box-shadow: 0 4px 12px var(--shadow-color); overflow: hidden; }
        .section-header { padding: 20px 24px; font-size: 1.25rem; font-weight: 700; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; }
        .section-title { display: flex; align-items: center; gap: 12px; }
        .advanced-settings-btn { background: var(--primary-color); color: white; border: none; border-radius: 8px; padding: 8px 16px; font-size: 0.9rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; white-space: nowrap; }
        .advanced-settings-btn:hover { background: var(--primary-hover); transform: translateY(-2px); }
        .section-content { padding: 24px; }
        .subscription-grid { display: flex; flex-direction: column; gap: 16px; }
        .subscription-card { background: #fcfdff; border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; transition: all 0.3s ease; }
        .subscription-card:hover { transform: translateY(-2px); box-shadow: 0 8px 16px var(--shadow-color); }
        .subscription-card h4 { color: var(--primary-color); margin-bottom: 12px; font-size: 1.1rem; font-weight: 700; }
        .subscription-link { background: #f4f7f9; border: 1px solid #e0e6ed; border-radius: 8px; padding: 12px; font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; font-size: 0.9rem; margin-bottom: 16px; word-break: break-all; cursor: pointer; color: #333; }
        .button-group { display: flex; gap: 12px; }
        .show-more-btn { margin-top: 16px; padding: 12px 24px; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem; font-weight: 500; transition: all 0.3s ease; }
        .show-more-btn:hover { background: var(--primary-hover); transform: translateY(-2px); }
        .additional-subscriptions { display: none; margin-top: 16px; }
        .additional-subscriptions.show { display: block; }
        .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.7); z-index: 10001; justify-content: center; align-items: center; }
        .modal.show { display: flex; }
        .modal-content { background: white; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3); }
        .modal-header { padding: 24px 24px 0; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); margin-bottom: 24px; }
        .modal-header h3 { margin: 0; color: var(--primary-color); font-size: 1.4rem; font-weight: 700; }
        .modal-close-btn { background: #f0f0f0; border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; }
        .modal-close-btn:hover { background: #e0e0e0; transform: scale(1.1); }
        .modal-body { padding: 0 24px 24px; }
        .setting-item { margin-bottom: 20px; }
        .setting-label { display: flex; align-items: center; cursor: pointer; font-weight: 500; color: var(--text-color); margin-bottom: 8px; position: relative; padding-left: 32px; }
        .setting-label input[type="checkbox"] { position: absolute; opacity: 0; cursor: pointer; left: 0; }
        .checkmark { position: absolute; left: 0; top: 50%; transform: translateY(-50%); height: 20px; width: 20px; background-color: #f0f0f0; border: 2px solid var(--border-color); border-radius: 4px; transition: all 0.3s ease; }
        .setting-label input:checked ~ .checkmark { background-color: var(--primary-color); border-color: var(--primary-color); }
        .setting-label input:checked ~ .checkmark:after { content: ""; position: absolute; display: block; left: 6px; top: 2px; width: 6px; height: 10px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
        .setting-input { width: 100%; padding: 12px 16px; border: 2px solid var(--border-color); border-radius: 8px; font-size: 1rem; transition: all 0.3s ease; font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; }
        .setting-input:focus { outline: none; border-color: var(--primary-color); box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1); }
        .setting-input:disabled { background-color: #f8f9fa; color: #6c757d; cursor: not-allowed; }
        .modal-footer { padding: 24px; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: 12px; }
        .modal-btn { padding: 12px 24px; border: none; border-radius: 8px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; min-width: 100px; }
        .modal-btn-primary { background: var(--primary-color); color: white; }
        .modal-btn-primary:hover { background: var(--primary-hover); transform: translateY(-2px); }
        .modal-btn-secondary { background: #f8f9fa; color: var(--text-color); border: 1px solid var(--border-color); }
        .modal-btn-secondary:hover { background: #e9ecef; transform: translateY(-2px); }
        .config-grid { display: flex; flex-direction: column; gap: 16px; }
        .footer { text-align: center; padding: 20px; margin-top: 32px; color: var(--text-light); font-size: 0.85rem; border-top: 1px solid var(--border-color); }
        .btn { padding: 10px 16px; border: none; border-radius: 8px; font-size: 0.9rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        .btn-primary { background-color: var(--primary-color); color: white; }
        .btn-primary:hover { background-color: var(--primary-hover); transform: translateY(-2px); }
        .btn-secondary { background-color: var(--secondary-color); color: white; }
        .btn-secondary:hover { background-color: #38cba9; transform: translateY(-2px); }
        .details-section details { border-bottom: 1px solid var(--border-color); }
        .details-section details:last-child { border-bottom: none; }
        .details-section summary { padding: 20px 24px; font-size: 1.1rem; font-weight: 500; cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; position: relative; }
        .summary-content { display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .summary-title { display: flex; align-items: center; gap: 8px; }
        .summary-subtitle { font-size: 0.75rem; font-weight: 400; color: var(--text-light); }
        .summary-actions { display: flex; gap: 8px; align-items: center; margin-right: 20px; }
        .summary-btn { padding: 6px 12px; border: none; border-radius: 6px; font-size: 0.8rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; }
        .summary-btn.enabled { background-color: var(--primary-color); color: white; }
        .summary-btn.enabled:hover { background-color: var(--primary-hover); transform: translateY(-1px); }
        .summary-btn.disabled { background: #e0e0e0; color: #9e9e9e; cursor: not-allowed; }
        .details-section summary::-webkit-details-marker { display: none; }
        .details-section summary::after { content: '▼'; font-size: 0.8em; transition: transform 0.2s; position: absolute; right: 24px; }
        .details-section details[open] summary::after { transform: rotate(180deg); }
        .details-content { padding: 0 24px 24px; background-color: #fcfdff; }
        .config-card { background: #f8f9fa; border-radius: 8px; padding: 16px; border-left: 4px solid var(--primary-color); }
        .config-label { font-weight: 500; color: var(--text-light); margin-bottom: 4px; font-size: 0.85rem; }
        .config-value { font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; word-break: break-all; font-size: 0.9rem; font-weight: 600; color: var(--text-color); }
        .link-card { background: #f8f9fa; border-radius: 12px; padding: 20px; margin-bottom: 16px; border-left: 4px solid var(--secondary-color); }
        .link-card:last-child { margin-bottom: 0; }
        .link-label { font-weight: 700; color: #2a8a73; margin-bottom: 8px; font-size: 1.1rem; }
        .link-content { font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; font-size: 0.9rem; background: #f0f4f8; padding: 12px; border-radius: 8px; word-break: break-all; cursor: pointer; }
        @media (max-width: 768px) {
            .container { padding: 16px; }
            .header { padding: 24px 16px; }
            .header h1 { font-size: 2rem; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 id="pageHeader">🚀 简单隧道 配置中心</h1>
        </div>
        <div id="loading" class="loading">
            <div class="spinner"></div>
            <p>正在加载配置信息...</p>
        </div>
        <div id="content" class="content">
            <div class="section">
                <div class="section-header">
                    <div class="section-title">
                        <span>📋</span>
                        <span>订阅链接</span>
                    </div>
                    <button class="advanced-settings-btn" onclick="openAdvancedSettings()">⚙️ 自定义订阅设置</button>
                </div>
                <div class="section-content">
                    <div class="subscription-grid" id="subscriptionLinks"></div>
                </div>
            </div>
        </div>
    </div>
    <div class="footer"><p id="userAgent"></p></div>
    <div id="advancedModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>⚙️ 自定义订阅设置</h3>
                <button class="modal-close-btn" onclick="closeAdvancedSettings()">×</button>
            </div>
            <div class="modal-body">
                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="subEnabled" onchange="updateSettings()">
                        <span class="checkmark"></span>
                        🚀 优选订阅生成器
                    </label>
                    <input type="text" id="subInput" placeholder="sub.google.com" class="setting-input">
                </div>
                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="proxyipEnabled" onchange="updateProxySettings('proxyip')">
                        <span class="checkmark"></span>
                        🌐 PROXYIP
                    </label>
                    <input type="text" id="proxyipInput" placeholder="proxyip.cmliussss.net:443" class="setting-input">
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn modal-btn-secondary" onclick="closeAdvancedSettings()">返回</button>
                <button class="modal-btn modal-btn-primary" onclick="saveAdvancedSettings()">保存</button>
            </div>
        </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/@keeex/qrcodejs-kx@1.0.2/qrcode.min.js"></script>
    <script>
        let configData = null;
        document.addEventListener('DOMContentLoaded', function() { loadConfig(); });
        async function loadConfig() {
            try {
                const response = await fetch(window.location.pathname + '/config.json?token=${token}&t=' + Date.now());
                if (!response.ok) throw new Error('HTTP error! status: ' + response.status);
                configData = await response.json();
                document.getElementById('loading').style.display = 'none';
                document.getElementById('content').style.display = 'grid';
                renderSubscriptionLinks();
                document.getElementById('userAgent').textContent = 'User-Agent: ' + configData.UA;
            } catch (error) {
                console.error('加载配置失败:', error);
                document.getElementById('loading').innerHTML = '<p style="color: red;">❌ 加载配置失败，请刷新页面重试</p>';
            }
        }
        function renderSubscriptionLinks() {
            const container = document.getElementById('subscriptionLinks');
            const host = configData.config.HOST;
            const uuid = configData.config.UUID;
            const subscriptions = [
                { name: '自适应订阅', suffix: '?sub', primary: true },
                { name: 'Base64订阅', suffix: '?b64', primary: false }
            ];
            container.innerHTML = '';
            const primarySub = subscriptions.find(sub => sub.primary);
            const primaryUrl = buildSubscriptionUrl(host, uuid, primarySub.suffix);
            const primaryCard = document.createElement('div');
            primaryCard.className = 'subscription-card';
            primaryCard.innerHTML = '<h4>' + primarySub.name + '</h4>' +
                '<div class="subscription-link">' + primaryUrl + '</div>' +
                '<div class="button-group">' +
                    '<button class="btn btn-primary">📋 复制</button>' +
                '</div>';
            primaryCard.querySelector('.subscription-link').addEventListener('click', () => copyText(primaryUrl));
            primaryCard.querySelector('.btn-primary').addEventListener('click', () => copyText(primaryUrl));
            container.appendChild(primaryCard);
        }
        function buildSubscriptionUrl(host, uuid, suffix) {
            let baseUrl = 'https://${proxyhost}' + host + '/' + uuid + suffix;
            const settings = getAdvancedSettings();
            const params = [];
            if (settings.subEnabled && settings.subValue) {
                if (suffix === '?sub') {
                    baseUrl = 'https://${proxyhost}' + host + '/' + uuid + '?sub=' + encodeURIComponent(settings.subValue);
                } else {
                    params.push('sub=' + encodeURIComponent(settings.subValue));
                }
            }
            if (settings.proxyipEnabled && settings.proxyipValue) {
                params.push('proxyip=' + encodeURIComponent(settings.proxyipValue));
            }
            if (params.length > 0) {
                const separator = baseUrl.includes('?') ? '&' : '?';
                return baseUrl + separator + params.join('&');
            }
            return baseUrl;
        }
        function copyText(text) {
            navigator.clipboard.writeText(text).then(() => {
                showToast('✅ 已复制到剪贴板');
            }).catch(err => {
                console.error('复制失败:', err);
                showToast('❌ 复制失败');
            });
        }
        function showToast(message, duration = 3000) {
            const toast = document.createElement('div');
            toast.style.cssText = 'position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.7); color: white; padding: 12px 24px; border-radius: 8px; z-index: 10000; font-weight: 500; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);';
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => { toast.remove(); }, duration);
        }
        function openAdvancedSettings() {
            document.getElementById('advancedModal').classList.add('show');
            loadAdvancedSettings();
        }
        function closeAdvancedSettings() {
            document.getElementById('advancedModal').classList.remove('show');
        }
        function loadAdvancedSettings() {
            const settings = getAdvancedSettings();
            document.getElementById('subEnabled').checked = settings.subEnabled;
            document.getElementById('subInput').value = settings.subValue;
            document.getElementById('subInput').disabled = !settings.subEnabled;
            document.getElementById('proxyipEnabled').checked = settings.proxyipEnabled;
            document.getElementById('proxyipInput').value = settings.proxyipValue;
            document.getElementById('proxyipInput').disabled = !settings.proxyipEnabled;
        }
        function getAdvancedSettings() {
            const settings = localStorage.getItem('advancedSubscriptionSettings');
            if (settings) return JSON.parse(settings);
            return {
                subEnabled: false,
                subValue: '',
                proxyipEnabled: false,
                proxyipValue: ''
            };
        }
        function saveAdvancedSettings() {
            const settings = {
                subEnabled: document.getElementById('subEnabled').checked,
                subValue: document.getElementById('subInput').value,
                proxyipEnabled: document.getElementById('proxyipEnabled').checked,
                proxyipValue: document.getElementById('proxyipInput').value
            };
            localStorage.setItem('advancedSubscriptionSettings', JSON.stringify(settings));
            closeAdvancedSettings();
            renderSubscriptionLinks();
            showToast('🎉 设置已保存！请重新复制上方更新后的订阅链接', 5000);
        }
        function updateSettings() {
            const enabled = document.getElementById('subEnabled').checked;
            document.getElementById('subInput').disabled = !enabled;
        }
        function updateProxySettings(type) {
            const enabled = document.getElementById(type + 'Enabled').checked;
            if (enabled) {
                const proxyTypes = ['proxyip'];
                proxyTypes.forEach(proxyType => {
                    if (proxyType !== type) {
                        document.getElementById(proxyType + 'Enabled').checked = false;
                        document.getElementById(proxyType + 'Input').disabled = true;
                    }
                });
            }
            document.getElementById(type + 'Input').disabled = !enabled;
        }
    </script>
</body>
</html>`;
    },
    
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
            Config.runtime.proxyIP = Config.runtime.proxyIPs.length > 0 ? Config.runtime.proxyIPs[Math.floor(Math.random() * Config.runtime.proxyIPs.length)] : '';
            Config.runtime.socks5Address = Config.runtime.socks5s.length > 0 ? Config.runtime.socks5s[Math.floor(Math.random() * Config.runtime.socks5s.length)] : '';
            Config.runtime.enableHttp = env.HTTP ? true : (Config.runtime.socks5Address ? Config.runtime.socks5Address.toLowerCase().includes('http://') : false);
            Config.runtime.socks5Address = Config.runtime.socks5Address ? Config.runtime.socks5Address.split('//')[1] || Config.runtime.socks5Address : '';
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
