# Sample Input/Output

## Sample 1: C Code (Factorial)

**Input:**
```c
#include <stdio.h>

int main() {
    int n, i;
    unsigned long long fact = 1;
    printf("Enter an integer: ");
    scanf("%d", &n);

    if (n < 0)
        printf("Error! Factorial of a negative number doesn't exist.");
    else {
        for (i = 1; i <= n; ++i) {
            fact *= i;
        }
        printf("Factorial of %d = %llu", n, fact);
    }

    return 0;
}
```

**Output (AI Agent Response):**

### 1. ALGORITHM
1. Start.
2. Initialize variables `n`, `i`, and `fact` = 1.
3. specific Prompt user for input.
4. Read integer `n`.
5. Check if `n` < 0:
   - If true: Print error message.
   - If false:
     - Loop `i` from 1 to `n`:
       - Multiply `fact` by `i`.
     - Print `fact`.
6. End.

### 2. FLOWCHART
Start -> Input n -> Is n < 0? 
  |-> Yes -> Print Error -> End
  |-> No -> i=1 -> Is i <= n?
      |-> Yes -> fact = fact * i -> i++ -> Loop
      |-> No -> Print fact -> End

### 3. EXPLANATION
The code calculates the factorial of a number. It first checks if the number is negative (factorial doesn't exist for negatives). If positive, it uses a loop to multiply all numbers from 1 up to the input number and stores the result in `fact`. Finally, it prints the result.

---

## Sample 2: Python Code (Rejection Test)

**Input:**
```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n-1)
```

**Output:**
Error: Python code is NOT allowed! Please try C, C++, Java, or JavaScript.
