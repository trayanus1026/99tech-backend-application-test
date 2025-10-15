import * as readline from 'readline';

function sum_to_n_a(n: number): number {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

function sum_to_n_b(n: number): number {
    return (n * (n + 1)) / 2;
}

function sum_to_n_c(n: number): number {
    if (n <= 0) return 0;
    return n + sum_to_n_c(n - 1);
}

// Get input from user
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Enter a number: ', (input: string) => {
    const n = parseInt(input);
    
    if (isNaN(n)) {
        console.log('Invalid input. Please enter a valid number.');
        rl.close();
        return;
    }
    
    console.log(`\nResults for n = ${n}:`);
    console.log(`sum_to_n_a(${n}) = ${sum_to_n_a(n)}`);
    console.log(`sum_to_n_b(${n}) = ${sum_to_n_b(n)}`);
    console.log(`sum_to_n_c(${n}) = ${sum_to_n_c(n)}`);
    
    rl.close();
});

