const EventEmitter = require('events');
class SSEManager extends EventEmitter { }
module.exports = new SSEManager();
