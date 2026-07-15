const fs = require('fs');
const path = require('path');

const filesToFix = [
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/components/MessagesList/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/components/NotificationsPopOver/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/components/QrcodeModal/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/components/Ticket/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/components/TicketsList/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/hooks/useAuth.js/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/Contacts/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/Queues/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/QuickAnswers/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/Settings/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/Tags/index.js",
  "c:/Users/Thaina/OneDrive/Área de Trabalho/Sistema de IA/frontend/src/pages/Users/index.js"
];

for (const file of filesToFix) {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // We need to look for `socket.on("eventName", ...)` and replace `socket.disconnect();` with `socket.off("eventName");`
  // Some files have multiple `socket.on`s.
  // We can just find all strings that match `socket.on("something"`
  
  const regex = /socket\.on\("([^"]+)"/g;
  let match;
  const events = new Set();
  
  while ((match = regex.exec(content)) !== null) {
    events.add(match[1]);
  }

  if (events.size > 0) {
    let offStatements = Array.from(events).map(e => `socket.off("${e}");`).join('\n\t\t\t');
    content = content.replace(/socket\.disconnect\(\);/g, offStatements);
  } else {
      content = content.replace(/socket\.disconnect\(\);/g, '// socket.disconnect() removed');
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
}
