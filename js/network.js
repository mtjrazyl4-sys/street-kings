// اتصال P2P عبر PeerJS
// المضيف ينشئ غرفة -> يحصل على ID
// الضيف ينضم باستخدام ID المضيف
export class Network {
  constructor() {
    this.peer = null;
    this.conns = [];          // للمضيف: قائمة الضيوف
    this.hostConn = null;     // للضيف: اتصال المضيف
    this.isHost = false;
    this.onRemoteState = null; // callback(state, id)
    this.myId = 'host';
    this.roomId = null;
  }

  createRoom() {
    return new Promise((resolve, reject) => {
      this.peer = new Peer(undefined, { debug: 1 });
      this.peer.on('open', id => {
        this.isHost = true;
        this.myId = 'host';
        this.roomId = id;
        resolve(id);
      });
      this.peer.on('error', reject);

      this.peer.on('connection', conn => {
        this.conns.push(conn);
        conn.on('data', data => {
          if (this.onRemoteState) this.onRemoteState(data, conn.peer);
        });
      });
    });
  }

  joinRoom(hostId) {
    return new Promise((resolve, reject) => {
      this.peer = new Peer(undefined, { debug: 1 });
      this.peer.on('open', id => {
        this.isHost = false;
        this.myId = id;
        this.hostConn = this.peer.connect(hostId, { reliable: false });
        this.hostConn.on('open', () => resolve());
        this.hostConn.on('data', data => {
          if (this.onRemoteState) this.onRemoteState(data, 'host');
        });
        this.hostConn.on('error', reject);
      });
      this.peer.on('error', reject);
    });
  }

  // المضيف يبث الحالة لكل الضيوف
  broadcast(state) {
    if (!this.isHost) return;
    this.conns.forEach(c => { if (c.open) c.send(state); });
  }

  // الضيف يرسل للمضيف
  sendToHost(state) {
    if (this.isHost || !this.hostConn?.open) return;
    this.hostConn.send(state);
  }
}
