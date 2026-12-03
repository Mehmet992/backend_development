const fs = require('fs').promises;
const path = require('path');

const dataPath = path.join(__dirname, '..', '..', 'data', 'tasks.json');

async function readTasks() {
    try {
        const data = await fs.readFile(dataPath, 'utf-8');
        return JSON.parse(data);
    } catch (err){
        if (err.code === 'ENOENT') {
            return [];
        }

        if (err instanceof SyntaxError) {
            console.log("Syntax error in the data!");
            return [];
        }

        throw err;
    }
}

async function writeTasks(Tasks) {
    try {
        // If the file doesn't exist, create it. Avoiding file existing checking
        await fs.mkdir(path.dirname(dataPath), {recursive: true});

        const data = JSON.stringify(Tasks, null, 2);
        await fs.writeFile(dataPath, data, 'utf-8');
        return true;
    } catch (err) {
        console.log("Error while writing file!");
        throw err;
    }
}

module.exports = { readTasks, writeTasks };