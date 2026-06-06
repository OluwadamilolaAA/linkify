const onlineUsers = new Map();

const addUserSocket = (userId, socketId) => {
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socketId);
};

const removeUserSocket = (userId, socketId) => {
  if (!onlineUsers.has(userId)) return;

  onlineUsers.get(userId).delete(socketId);

  if (onlineUsers.get(userId).size === 0) {
    onlineUsers.delete(userId);
  }
};
const getUserSocketIds = (userId) => {
    return onlineUsers.get(userId) || new Set();
  };

  const isUserOnline = (userId) => {
    return onlineUsers.has(userId);
  };

  const getOnlineUserIds = () => {
    return Array.from(onlineUsers.keys());
  };

module.exports = {
  addUserSocket,
  removeUserSocket,
  getUserSocketIds,
  isUserOnline,
  getOnlineUserIds,
};
