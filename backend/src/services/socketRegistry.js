const libraryRooms = new Map();

export const socketRegistry = {
  joinLibrary(socket, libraryId) {
    socket.join(`library:${libraryId}`);
    libraryRooms.set(socket.id, libraryId);
  },
  leaveLibrary(socket) {
    const libraryId = libraryRooms.get(socket.id);
    if (libraryId) {
      socket.leave(`library:${libraryId}`);
      libraryRooms.delete(socket.id);
    }
  },
};
