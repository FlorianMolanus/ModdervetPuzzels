#!/usr/bin/env node

import {Command} from 'commander';
const program = new Command();
import fs from "node:fs";
import readline from "node:readline/promises";
import { fileURLToPath } from 'node:url';

const DATA_FILE = fileURLToPath(
  new URL("./scores.json", import.meta.url)
);

function getJson() {
  if (!fs.existsSync(DATA_FILE) || fs.statSync(DATA_FILE).size === 0) {
    return { months: {} };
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
    const name = str.toLowerCase();
    const data = getJson();
    var date = new Date();
    var month = options.month ?? (date.getMonth() + 1);

    if (!data.months[month]) {
      data.months[month] = {"first": [name], "rest": []};
    } else {
      var firstArray = data.months[month].first;
      var restArray = data.months[month].rest;
      if (firstArray.length < 3) {
        firstArray.push(name);
      } else {
        restArray.push(name);
      }
    }


    saveJson(data);
    console.log("Submission for " + name + " saved. Get scores with get-scores.");
  });

program.command('get-scores')
  .description("Get scores of all participants")
  .option("--month <int>", "specific month number", parseInt)
  .action((options) => {
    const data = getJson();
    var months = Object.values(data.months);
    var len = months.length;
    if (options.month != null) {
      const month = data.months[options.month];
      months = [month];
      len = 1;
    }

    const scores = new Map();
    for (var i = 0; i < len; i++) {
      var month = months[i];
      for (const participant of month.first) {
        if (scores.has(participant)) {
          scores.set(participant, scores.get(participant) + 2);
        } else {
          scores.set(participant, 2);
        }
      }
      for (const participant of month.rest) {
        if (scores.has(participant)) {
          scores.set(participant, scores.get(participant) + 1);
        } else {
          scores.set(participant, 1);
        }
      }
    }

    const sortedScores = Array.from(scores)
      .sort((a, b) => b[1] - a[1])
      .map(([participant, score], index) => ({
        Rank: index + 1,
        Participant: participant,
        Score: score
      }));

    console.log( "Scoreboard: ")
    console.log(
      "Rank".padEnd(8) + 
      "Participant".padEnd(18) + 
      "Score"
    );

    console.log("-".repeat(34));

    for (const { Rank, Participant, Score } of sortedScores) {
      console.log(
        String(Rank).padEnd(8) +
        Participant.padEnd(18) +
        Score
      );
    }

  });

program.command("reset")
  .description("reset the whole scoreboard")
  .action(async () => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await rl.question(
      "Are you sure you want to reset the scoreboard? (y/n): "
    )

    rl.close();

    if (answer.toLowerCase() !== 'y') {
      console.log("Reset cancelled.");
      return;
    } 
    saveJson({ months: {} });
    console.log("Scoreboard succesfully reset.");
  });

program.parse();



