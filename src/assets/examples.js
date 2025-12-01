export const examples = {
    brackets: `// Example code with various brackets - WITH ERRORS
function example() {
    const array = [1, 2, 3];
    if (array.length > 0) {
        return { result: array[0] };
    }
    return null;
}

/* Multi-line comment with {brackets} */
// Special comments: (* example *)

// Примеры с ошибками скобок:
function problematicFunction() {
    const obj = { key: "value";  // Ошибка: отсутствует }
    const arr = [1, 2, 3;        // Ошибка: отсутствует ]
    
    if (true) {
        console.log("Hello";      // Ошибка: отсутствует )
    }
    
    // Неправильные специальные комментарии:
    (* This comment is not closed properly
    
    return null;
}

// Еще ошибки:
const nested = {
    level1: {
        level2: [1, 2, 3         // Ошибка: отсутствует ] и }
    }
};`,
    pascal: `// Pascal-like code example - WITH STRUCTURAL ERRORS
program ExampleProgram;

procedure CalculateSum;
var
    i, sum: integer;
begin
    sum := 0;
    for i := 1 to 10 do
    begin
        sum := sum + i;
    end;
    writeln('Sum: ', sum);
end;

function FindMax(arr: array of integer): integer;
var
    i, max: integer;
begin
    max := arr[0];
    for i := 1 to High(arr) do
    begin
        if arr[i] > max then
            max := arr[i];
    end;
    FindMax := max;
end;

// Примеры с ошибками структур:
procedure ProblematicProcedure;
begin
    repeat
        writeln('Hello World');
        // Ошибка: отсутствует until
    
    case userChoice of
        1: begin
            writeln('Option 1 selected');
            // Ошибка: отсутствует end для begin
        2: begin
            writeln('Option 2 selected');
        end;
        // Ошибка: отсутствует end для case
    
    record Point
        x: integer;
        y: integer;
        // Ошибка: отсутствует end для record
end;

// Еще ошибки:
procedure AnotherProblem;
begin
    if condition then
    begin
        writeln('Condition is true');
    // Ошибка: отсутствует end для begin
end;`
};
