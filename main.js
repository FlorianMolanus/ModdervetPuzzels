import {Command} from 'commander';
const program = new Command();
const fs = require("fs");

const DATA_FILE = "scores.json"

function getJson() {
  if (!fs.existsSync(DATA_FILE)) {
    return { months: [] };
  }

  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveJson(data) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(data, null, 2)
  );
}



program
  .name("puzzeloplossingen-bijhouder")
  .description("CLI om scores voor puzzels bij te houden.")
  .version("0.0.1");

program.command('new-submission')
  .description("Add points to participant")
  .argument("<string>", "Participant name")
  .option("--month <int>", "month number", parseInt)
  .action((str, options) => {
    const data = getJson();
    var date = new Date();
    var month = options.month ?? (date.getMonth() + 1);

    if (!data.months[month]) {
      data.months[month] = { "num": month, "first": [str], "rest": []};
    } else {
      firstArray = data.months[month].first;
      restArray = data.months[month].rest;
      if (firstArray.length < 3) {
        firstArray.push(str);
      } else {
        restArray.push(str);
      }
    }


    saveJson(data);
    console.log("Submission for " + str + "saved. Get scores with get-scores.");
  });

program.command('get-scores')
  .description("Get scores of all participants")
  .option("--last")
  .action((str, options) => {
    
  })

program.parse();



