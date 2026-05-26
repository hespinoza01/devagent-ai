#!/usr/bin/env node
import { executePostinstall } from "../src/postinstall.js";

executePostinstall(process.env);
